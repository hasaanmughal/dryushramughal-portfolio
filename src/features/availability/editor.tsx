"use client";
import { useEffect, useState, type FormEvent } from "react";
import { ruleSchema, exceptionSchema } from "../appointments/schemas";
import type { Choice } from "../appointments/components/slot-picker";
type Entry = {
  id: string;
  clinic_id: string;
  weekday?: number;
  local_date?: string;
  local_start: string | null;
  local_end: string | null;
  slot_minutes: number | null;
  active?: boolean;
  closed?: boolean;
  updated_at: string;
};
export function AvailabilityEditor({
  clinics,
  canEdit,
}: {
  clinics: Choice[];
  canEdit: boolean;
}) {
  const [kind, setKind] = useState<"rules" | "exceptions">("rules"),
    [rows, setRows] = useState<Entry[]>([]),
    [editing, setEditing] = useState<Entry | null>(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [revision, setRevision] = useState(0),
    [page, setPage] = useState(0),
    [more, setMore] = useState(false),
    [closed, setClosed] = useState(true);
  useEffect(() => {
    const abort = new AbortController();
    void (async () => {
      setBusy(true);
      try {
        const response = await fetch(
          `/api/v1/admin/availability/${kind}?page=${page}`,
          { cache: "no-store", signal: abort.signal },
        );
        const body = await response.json();
        if (abort.signal.aborted) return;
        if (!response.ok) {
          setMessage(body.error?.message ?? "Unable to load availability.");
          return;
        }
        setRows(body.data.items);
        setMore(body.data.hasMore);
      } catch {
        if (!abort.signal.aborted)
          setMessage("Availability is temporarily unavailable.");
      } finally {
        if (!abort.signal.aborted) setBusy(false);
      }
    })();
    return () => abort.abort();
  }, [kind, revision, page]);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const common = {
      clinic_id: form.get("clinic_id"),
      local_start:
        kind === "exceptions" && closed ? null : form.get("local_start"),
      local_end: kind === "exceptions" && closed ? null : form.get("local_end"),
      slot_minutes:
        kind === "exceptions" && closed
          ? null
          : Number(form.get("slot_minutes")),
    };
    const parsed =
      kind === "rules"
        ? ruleSchema.safeParse({
            ...common,
            weekday: Number(form.get("weekday")),
            active: form.has("active"),
          })
        : exceptionSchema.safeParse({
            ...common,
            local_date: form.get("local_date"),
            closed,
          });
    if (!parsed.success) {
      setMessage(
        "Check the date, interval and slot step. End time must follow start time.",
      );
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(
        `/api/v1/admin/availability/${kind}${editing ? "/" + editing.id : ""}`,
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            editing
              ? {
                  content: parsed.data,
                  expected_updated_at: editing.updated_at,
                }
              : parsed.data,
          ),
        },
      );
      const body = await response.json();
      if (!response.ok) {
        setMessage(body.error?.message ?? "Unable to save availability.");
        return;
      }
      setMessage("Availability saved. Existing appointments are unchanged.");
      setEditing(null);
      setRevision((v) => v + 1);
    } catch {
      setMessage("Unable to confirm this change. Reload before retrying.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(row: Entry) {
    if (
      busy ||
      !window.confirm(
        "Delete this availability entry? Existing appointments will remain reserved.",
      )
    )
      return;
    setBusy(true);
    try {
      const response = await fetch(
        `/api/v1/admin/availability/${kind}/${row.id}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ expected_updated_at: row.updated_at }),
        },
      );
      const body = await response.json();
      if (!response.ok) {
        setMessage(body.error?.message ?? "Unable to delete entry.");
        return;
      }
      setEditing(null);
      setRevision((v) => v + 1);
    } catch {
      setMessage(
        "The deletion could not be confirmed. Reload before retrying.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="library-navigation">
        <button
          onClick={() => {
            setKind("rules");
            setEditing(null);
            setPage(0);
          }}
        >
          Weekly rules
        </button>
        <button
          onClick={() => {
            setKind("exceptions");
            setEditing(null);
            setPage(0);
            setClosed(true);
          }}
        >
          Holidays & overrides
        </button>
      </div>
      <p>
        Rules use each clinic’s local timezone. Slot step defines the start-time
        grid; the selected service determines appointment duration. Overnight
        hours must be split at midnight.
      </p>
      <p role="status">{message || (busy ? "Loading…" : "")}</p>
      <ul className="editor-rows">
        {rows.map((row) => (
          <li key={row.id}>
            <strong>
              {clinics.find((item) => item.id === row.clinic_id)?.name ||
                "Clinic"}{" "}
              ·{" "}
              {kind === "rules"
                ? [
                    "Sunday",
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                  ][row.weekday!]
                : row.local_date}
            </strong>
            <span>
              {row.closed
                ? "Closed"
                : `${row.local_start}–${row.local_end} · ${row.slot_minutes} min step`}
              {row.active === false ? " · Inactive" : ""}
            </span>
            {canEdit && (
              <>
                <button
                  disabled={busy}
                  onClick={() => {
                    setEditing(row);
                    setClosed(row.closed ?? false);
                  }}
                >
                  Edit
                </button>
                <button disabled={busy} onClick={() => remove(row)}>
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="pagination">
        <button disabled={busy || !page} onClick={() => setPage((v) => v - 1)}>
          Previous
        </button>
        Page {page + 1}
        <button disabled={busy || !more} onClick={() => setPage((v) => v + 1)}>
          Next
        </button>
      </p>
      {canEdit && (
        <form
          key={`${kind}-${editing?.id || "new"}-${revision}`}
          onSubmit={save}
        >
          <h2>
            {editing ? "Edit" : "Add"}{" "}
            {kind === "rules" ? "weekly rule" : "date exception"}
          </h2>
          <div className="booking-fields">
            <p>
              <label htmlFor="availability-clinic">Clinic</label>
              <select
                id="availability-clinic"
                name="clinic_id"
                defaultValue={editing?.clinic_id || ""}
                required
              >
                <option value="">Choose clinic</option>
                {clinics.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.timezone}
                  </option>
                ))}
              </select>
            </p>
            {kind === "rules" ? (
              <p>
                <label htmlFor="weekday">Weekday</label>
                <select
                  id="weekday"
                  name="weekday"
                  defaultValue={editing?.weekday ?? 1}
                >
                  {[
                    "Sunday",
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                  ].map((day, index) => (
                    <option key={day} value={index}>
                      {day}
                    </option>
                  ))}
                </select>
              </p>
            ) : (
              <p>
                <label htmlFor="local-date">Local date</label>
                <input
                  id="local-date"
                  name="local_date"
                  type="date"
                  required
                  defaultValue={editing?.local_date || ""}
                />
              </p>
            )}
            {kind === "exceptions" && (
              <p className="field-wide">
                <label>
                  <input
                    type="checkbox"
                    checked={closed}
                    onChange={(e) => setClosed(e.target.checked)}
                  />
                  Closed for the entire local day
                </label>
              </p>
            )}
            {!(kind === "exceptions" && closed) && (
              <>
                <p>
                  <label htmlFor="local-start">Local start</label>
                  <input
                    type="time"
                    id="local-start"
                    name="local_start"
                    required
                    defaultValue={editing?.local_start?.slice(0, 5) || "09:00"}
                  />
                </p>
                <p>
                  <label htmlFor="local-end">Local end</label>
                  <input
                    type="time"
                    id="local-end"
                    name="local_end"
                    required
                    defaultValue={editing?.local_end?.slice(0, 5) || "17:00"}
                  />
                </p>
                <p>
                  <label htmlFor="slot-step">Slot step · minutes</label>
                  <input
                    type="number"
                    id="slot-step"
                    name="slot_minutes"
                    min={5}
                    max={480}
                    step={1}
                    required
                    defaultValue={editing?.slot_minutes || 30}
                  />
                </p>
              </>
            )}
            {kind === "rules" && (
              <p>
                <label>
                  <input
                    type="checkbox"
                    name="active"
                    defaultChecked={editing?.active ?? true}
                  />
                  Active rule
                </label>
              </p>
            )}
          </div>
          <div className="form-actions">
            <button disabled={busy}>Save availability</button>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setRevision((v) => v + 1);
              }}
            >
              Cancel editing
            </button>
          </div>
        </form>
      )}
    </>
  );
}
