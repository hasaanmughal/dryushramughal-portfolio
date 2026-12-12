"use client";
import { useEffect, useState, type FormEvent } from "react";
import { contentDefinitions, type Field } from "../definitions";
import type { ContentRecord, ContentResource } from "../model";

function fieldValue(field: Field, row: ContentRecord | null): string | number {
  const value = row?.[field.key] ?? field.initial ?? "";
  if (field.kind === "datetime-local" && typeof value === "string" && value) {
    const date = new Date(value);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  }
  return typeof value === "number" || typeof value === "string" ? value : "";
}
export function ContentEditor({ resource }: { resource: ContentResource }) {
  const definition = contentDefinitions[resource];
  const [rows, setRows] = useState<ContentRecord[]>([]);
  const [editing, setEditing] = useState<ContentRecord | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  const [fields, setFields] = useState<string[]>([]);
  const [media, setMedia] = useState<{ name: string }[]>([]);
  useEffect(() => {
    let current = true;
    void (async () => {
      try {
        const response = await fetch(
          `/api/v1/admin/content/${resource}?page=${page}`,
          { cache: "no-store" },
        );
        const result = await response.json();
        if (!current) return;
        if (!response.ok) {
          setMessage(result.error?.message ?? "Unable to load content.");
          return;
        }
        setRows(result.data.items);
        setHasMore(result.data.hasMore);
        if (resource === "profile") {
          const assets = await fetch("/api/v1/admin/media", {
            cache: "no-store",
          });
          const body = await assets.json();
          if (assets.ok && current) setMedia(body.data.items);
        }
      } catch {
        if (current)
          setMessage("Content is temporarily unavailable. Try again.");
      } finally {
        if (current) setBusy(false);
      }
    })();
    return () => {
      current = false;
    };
  }, [resource, page, revision]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const content: Record<string, unknown> = {};
    for (const field of definition.fields) {
      const raw = String(form.get(field.key) ?? "");
      content[field.key] =
        field.kind === "checkbox"
          ? form.has(field.key)
          : field.nullable && raw === ""
            ? null
            : field.kind === "number"
              ? Number(raw)
              : field.kind === "datetime-local" && raw
                ? new Date(raw).toISOString()
                : raw;
    }
    setBusy(true);
    setMessage("");
    setFields([]);
    try {
      const response = await fetch(
        `/api/v1/admin/content/${resource}${editing ? "/" + editing.id : ""}`,
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            editing
              ? { content, expected_updated_at: editing.updated_at }
              : content,
          ),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error?.message ?? "Unable to save content.");
        setFields(result.error?.fields ?? []);
        return;
      }
      setMessage("Content saved.");
      setEditing(null);
      setRevision((value) => value + 1);
    } catch {
      setMessage("Unable to save content. Try again.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(row: ContentRecord) {
    const warning =
      resource === "profile"
        ? "Delete this profile and its qualifications and experience entries?"
        : `Delete this ${definition.singular.toLowerCase()}?`;
    if (busy || !window.confirm(warning)) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(
        `/api/v1/admin/content/${resource}/${row.id}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ expected_updated_at: row.updated_at }),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error?.message ?? "Unable to delete content.");
        return;
      }
      setEditing(null);
      setRevision((value) => value + 1);
      setMessage("Content deleted.");
    } catch {
      setMessage("Unable to delete content. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p>{definition.help}</p>
      <p role="status" aria-live="polite">
        {message || (busy ? "Loading…" : "")}
      </p>
      <button
        disabled={busy}
        onClick={() => {
          setBusy(true);
          setRevision((value) => value + 1);
        }}
      >
        Reload content
      </button>
      {rows.length === 0 && !busy && <p>No entries yet.</p>}
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <strong>
              {String(row[definition.primary] ?? definition.singular)}
            </strong>{" "}
            — {row.published ? "Published" : "Draft"}
            {row.active === false ? " (inactive)" : ""}{" "}
            <button
              disabled={busy}
              onClick={() => {
                setEditing(row);
                setFields([]);
                setMessage("");
              }}
            >
              Edit
            </button>{" "}
            <button disabled={busy} onClick={() => void remove(row)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      <p>
        <button
          disabled={busy || page === 0}
          onClick={() => {
            setBusy(true);
            setPage((value) => value - 1);
          }}
        >
          Previous
        </button>{" "}
        Page {page + 1}{" "}
        <button
          disabled={busy || !hasMore}
          onClick={() => {
            setBusy(true);
            setPage((value) => value + 1);
          }}
        >
          Next
        </button>
      </p>
      {(resource !== "profile" || rows.length === 0 || editing) && (
        <form key={`${editing?.id ?? "new"}-${revision}`} onSubmit={save}>
          <h2>
            {editing ? "Edit" : "Create"} {definition.singular.toLowerCase()}
          </h2>
          {definition.fields.map((field) => (
            <p key={field.key}>
              <label htmlFor={field.key}>{field.label}</label>
              <br />
              {field.kind === "textarea" ? (
                <textarea
                  id={field.key}
                  name={field.key}
                  defaultValue={fieldValue(field, editing)}
                  maxLength={field.maxLength}
                  required={field.required}
                  rows={6}
                  aria-invalid={fields.includes(field.key)}
                />
              ) : field.kind === "select" || field.kind === "media" ? (
                <select
                  id={field.key}
                  name={field.key}
                  defaultValue={fieldValue(field, editing)}
                  aria-invalid={fields.includes(field.key)}
                >
                  {field.kind === "media" ? (
                    <>
                      <option value="">No profile photo</option>
                      {editing?.image_path &&
                        !media.some(
                          (item) => item.name === editing.image_path,
                        ) && (
                          <option value={String(editing.image_path)}>
                            Current photo
                          </option>
                        )}
                      {media.map((item, index) => (
                        <option key={item.name} value={item.name}>
                          Public image {index + 1}
                        </option>
                      ))}
                    </>
                  ) : (
                    field.options?.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))
                  )}
                </select>
              ) : field.kind === "checkbox" ? (
                <input
                  id={field.key}
                  name={field.key}
                  type="checkbox"
                  defaultChecked={Boolean(
                    editing?.[field.key] ?? field.initial,
                  )}
                  aria-invalid={fields.includes(field.key)}
                />
              ) : (
                <input
                  id={field.key}
                  name={field.key}
                  type={field.kind}
                  defaultValue={fieldValue(field, editing)}
                  required={field.required}
                  maxLength={field.maxLength}
                  min={field.min}
                  max={field.max}
                  step={field.kind === "number" ? 1 : undefined}
                  aria-invalid={fields.includes(field.key)}
                />
              )}
              {fields.includes(field.key) && <span> Check this field.</span>}
            </p>
          ))}
          <button type="submit" disabled={busy}>
            {busy ? "Please wait…" : "Save content"}
          </button>{" "}
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setEditing(null);
              setFields([]);
              setRevision((value) => value + 1);
            }}
          >
            Cancel editing
          </button>
        </form>
      )}
    </>
  );
}
