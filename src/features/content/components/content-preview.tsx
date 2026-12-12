"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { contentDefinitions } from "../definitions";
import {
  parseRecord,
  type ContentRecord,
  type ContentResource,
} from "../model";
export function ContentPreview({
  resource,
  id,
}: {
  resource: ContentResource;
  id: string;
}) {
  const [record, setRecord] = useState<ContentRecord | null>(null);
  const [message, setMessage] = useState("Loading this entry…");
  useEffect(() => {
    const abort = new AbortController();
    void (async () => {
      try {
        const response = await fetch(
          `/api/v1/admin/content/${resource}/${id}`,
          { cache: "no-store", signal: abort.signal },
        );
        if (!response.ok) {
          if (!abort.signal.aborted)
            setMessage(
              response.status === 404
                ? "This entry no longer exists."
                : "This entry could not be loaded. Return to the editor or sign in again.",
            );
          return;
        }
        const body = await response.json();
        if (!abort.signal.aborted) {
          setRecord(parseRecord(resource, body.data));
          setMessage("");
        }
      } catch {
        if (!abort.signal.aborted)
          setMessage(
            "This entry is temporarily unavailable. Please try the editor again.",
          );
      }
    })();
    return () => abort.abort();
  }, [resource, id]);
  return (
    <>
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
      {record && (
        <>
          <div className="preview-banner">
            <span className="editor-status">
              {record.published ? "Marked published" : "Draft"}
            </span>
            <p>
              Staff-only content review. This preview does not publish anything
              or guarantee public eligibility.
            </p>
          </div>
          <article className="staff-preview">
            <h2>{String(record[contentDefinitions[resource].primary])}</h2>
            <dl>
              {contentDefinitions[resource].fields
                .filter(
                  (field) => field.key !== contentDefinitions[resource].primary,
                )
                .map((field) => (
                  <div key={field.key}>
                    <dt>{field.label}</dt>
                    <dd>
                      {record[field.key] === null || record[field.key] === ""
                        ? "Not provided"
                        : typeof record[field.key] === "boolean"
                          ? record[field.key]
                            ? "Yes"
                            : "No"
                          : String(record[field.key])}
                    </dd>
                  </div>
                ))}
            </dl>
          </article>
        </>
      )}
      <p>
        <Link className="button" href={`/admin/content/${resource}`}>
          Return to editor
        </Link>
      </p>
    </>
  );
}
