"use client";
import { useEffect, useState, type FormEvent } from "react";
import { SlotPicker, type Choice } from "./slot-picker";
import { BookingForm } from "./booking-form";
import { rescheduleSchema } from "../schemas";
type Appointment = {
  id: string;
  clinic_id: string;
  clinic_timezone: string;
  service_id: string;
  starts_at: string;
  ends_at: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string | null;
  status: string;
  reference: string;
  updated_at: string;
};
type Event = {
  id: string;
  event_type: string;
  from_status: string | null;
  to_status: string;
  previous_start: string | null;
  previous_end: string | null;
  created_at: string;
};
export function StaffBoard({
  clinics,
  services,
  enabled,
}: {
  clinics: Choice[];
  services: Choice[];
  enabled: boolean;
}) {
  const [rows, setRows] = useState<Appointment[]>([]),
    [page, setPage] = useState(0),
    [more, setMore] = useState(false),
    [status, setStatus] = useState(""),
    [date, setDate] = useState(""),
    [clinic, setClinic] = useState("");
  const [revision, setRevision] = useState(0),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const [editing, setEditing] = useState<Appointment | null>(null),
    [history, setHistory] = useState<{
      row: Appointment;
      events: Event[];
    } | null>(null),
    [walk, setWalk] = useState(false);
  const timezone =
    clinics.find((item) => item.id === clinic)?.timezone || "Asia/Karachi";
  useEffect(() => {
    const abort = new AbortController();
    void (async () => {
      setBusy(true);
      try {
        const query = new URLSearchParams({
          page: String(page),
          ...(date ? { date, timezone } : {}),
          ...(status ? { status } : {}),
          ...(clinic ? { clinicId: clinic } : {}),
        });
        const response = await fetch(`/api/v1/admin/appointments?${query}`, {
          cache: "no-store",
          signal: abort.signal,
        });
        const body = await response.json();
        if (abort.signal.aborted) return;
        if (!response.ok) {
          setMessage(body.error?.message ?? "Unable to load appointments.");
          return;
        }
        setRows(body.data.items);
        setMore(body.data.hasMore);
      } catch {
        if (!abort.signal.aborted)
          setMessage("Appointments are temporarily unavailable.");
      } finally {
        if (!abort.signal.aborted) setBusy(false);
      }
    })();
    return () => abort.abort();
  }, [page, date, status, clinic, timezone, revision]);
  async function mutate(row: Appointment, next: string) {
    if (
      busy ||
      !enabled ||
      !window.confirm(`Change this appointment to ${next}?`)
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/v1/admin/appointments/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: next,
          expected_updated_at: row.updated_at,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error?.message ?? "Unable to update appointment.");
        return;
      }
      setMessage("Appointment updated.");
      setHistory(null);
      setRevision((v) => v + 1);
    } catch {
      setMessage("The update could not be confirmed. Reload before retrying.");
    } finally {
      setBusy(false);
    }
  }
  async function reschedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || busy || !enabled) return;
    const form = new FormData(event.currentTarget);
    const parsed = rescheduleSchema.safeParse({
      clinic_id: form.get("clinic_id"),
      service_id: form.get("service_id"),
      starts_at: form.get("starts_at"),
      expected_updated_at: editing.updated_at,
    });
    if (!parsed.success) {
      setMessage("Choose a clinic, service and available time.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(
        `/api/v1/admin/appointments/${editing.id}/reschedule`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        },
      );
      const body = await response.json();
      if (!response.ok) {
        setMessage(body.error?.message ?? "Unable to reschedule.");
        return;
      }
      setEditing(null);
      setHistory(null);
      setMessage(
        "Appointment rescheduled. Previous times remain in its history.",
      );
      setRevision((v) => v + 1);
    } catch {
      setMessage(
        "The reschedule could not be confirmed. Reload before retrying.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function loadHistory(row: Appointment) {
    setMessage("");
    try {
      const response = await fetch(
        `/api/v1/admin/appointments/${row.id}/events`,
        { cache: "no-store" },
      );
      const body = await response.json();
      if (!response.ok) {
        setMessage(body.error?.message ?? "Unable to load history.");
        return;
      }
      setHistory({ row, events: body.data.items });
    } catch {
      setMessage("History is temporarily unavailable.");
    }
  }
  return (
    <>
      {!enabled && (
        <p className="notice">
          New bookings and staff edits are disabled pending setup and privacy
          approval. Existing appointments remain readable; unconfirmed requests
          still follow the 24-hour expiry policy.
        </p>
      )}
      <div className="schedule-toolbar">
        <p>
          <label htmlFor="filter-clinic">Clinic</label>
          <select
            id="filter-clinic"
            value={clinic}
            onChange={(e) => {
              setClinic(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All clinics · Asia/Karachi date filter</option>
            {clinics.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor="filter-date">Start date · {timezone}</label>
          <input
            type="date"
            id="filter-date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setPage(0);
            }}
          />
        </p>
        <p>
          <label htmlFor="filter-status">Status</label>
          <select
            id="filter-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All statuses</option>
            {[
              "requested",
              "confirmed",
              "rejected",
              "cancelled",
              "completed",
              "no_show",
            ].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </p>
      </div>
      <div className="form-actions">
        <button disabled={busy} onClick={() => setRevision((v) => v + 1)}>
          Refresh schedule
        </button>
        <button
          disabled={!enabled}
          onClick={() => {
            setEditing(null);
            setWalk(!walk);
          }}
        >
          {walk ? "Close walk-in form" : "Register walk-in"}
        </button>
      </div>
      <p role="status">{message || (busy ? "Loading…" : "")}</p>
      {walk && (
        <BookingForm
          clinics={clinics}
          services={services}
          enabled={enabled}
          staff
        />
      )}
      <div className="appointment-list">
        {rows.map((row) => {
          const zone = row.clinic_timezone || "Asia/Karachi";
          return (
            <article className="appointment-card" key={row.id}>
              <div className="appointment-card-heading">
                <h2>{row.contact_name}</h2>
                <span className="editor-status">{row.status}</span>
              </div>
              <p>
                {new Intl.DateTimeFormat("en-PK", {
                  timeZone: zone,
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(row.starts_at))}{" "}
                · {zone}
              </p>
              <p>
                {clinics.find((item) => item.id === row.clinic_id)?.name ||
                  "Clinic"}{" "}
                ·{" "}
                {services.find((item) => item.id === row.service_id)?.name ||
                  "Service"}
              </p>
              <p>
                <a href={`tel:${row.contact_phone}`}>{row.contact_phone}</a>
                {row.contact_email && (
                  <>
                    {" "}
                    ·{" "}
                    <a href={`mailto:${row.contact_email}`}>
                      {row.contact_email}
                    </a>
                  </>
                )}
              </p>
              <small>Reference: {row.reference}</small>
              <div className="appointment-actions">
                <button disabled={busy} onClick={() => loadHistory(row)}>
                  History
                </button>
                {["requested", "confirmed"].includes(row.status) && (
                  <button
                    disabled={busy || !enabled}
                    onClick={() => {
                      setEditing(row);
                      setWalk(false);
                      setMessage("");
                    }}
                  >
                    Reschedule
                  </button>
                )}
                {(row.status === "requested"
                  ? ["confirmed", "rejected", "cancelled"]
                  : row.status === "confirmed"
                    ? ["completed", "no_show", "cancelled"]
                    : []
                ).map((next) => (
                  <button
                    key={next}
                    disabled={busy || !enabled}
                    onClick={() => mutate(row, next)}
                  >
                    {next.replace("_", " ")}
                  </button>
                ))}
              </div>
            </article>
          );
        })}
      </div>
      {!busy && !rows.length && (
        <p className="notice">No appointments match these filters.</p>
      )}
      <p className="pagination">
        <button disabled={!page || busy} onClick={() => setPage((v) => v - 1)}>
          Previous
        </button>
        Page {page + 1}
        <button disabled={!more || busy} onClick={() => setPage((v) => v + 1)}>
          Next
        </button>
      </p>
      {editing && (
        <form onSubmit={reschedule}>
          <h2>Reschedule {editing.contact_name}</h2>
          <SlotPicker
            key={editing.id}
            clinics={clinics}
            services={services}
            staff
            initialClinic={editing.clinic_id}
            initialService={editing.service_id}
          />
          <div className="form-actions">
            <button disabled={busy || !enabled}>Save new time</button>
            <button type="button" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      {history && (
        <section className="staff-preview">
          <h2>History · {history.row.contact_name}</h2>
          <ol>
            {history.events.map((item) => (
              <li key={item.id}>
                <strong>{item.event_type}</strong> ·{" "}
                {item.from_status ? `${item.from_status} → ` : ""}
                {item.to_status}
                <p>
                  {new Intl.DateTimeFormat("en-PK", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Karachi",
                  }).format(new Date(item.created_at))}{" "}
                  · Asia/Karachi
                </p>
                {item.previous_start && (
                  <p>
                    Previous time: {new Date(item.previous_start).toISOString()}
                  </p>
                )}
              </li>
            ))}
          </ol>
          <small>Up to 100 recorded events.</small>
          <button onClick={() => setHistory(null)}>Close history</button>
        </section>
      )}
    </>
  );
}
