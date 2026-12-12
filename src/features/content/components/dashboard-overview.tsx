"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { contentDefinitions, contentResourceNames } from "../definitions";
import {
  parseRecord,
  type ContentRecord,
  type ContentResource,
} from "../model";
import { Icon } from "../../../components/site/icon";

type Area = {
  resource: ContentResource;
  items: ContentRecord[];
  hasMore: boolean;
  failed: boolean;
};
export function DashboardOverview() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const abort = new AbortController();
    void Promise.all(
      contentResourceNames.map(async (resource) => {
        try {
          const response = await fetch(
            `/api/v1/admin/content/${resource}?limit=5`,
            { cache: "no-store", signal: abort.signal },
          );
          if (!response.ok) throw new Error("Unavailable");
          const body = await response.json();
          return {
            resource,
            items: (body.data.items as unknown[]).map((row) =>
              parseRecord(resource, row),
            ),
            hasMore: Boolean(body.data.hasMore),
            failed: false,
          };
        } catch {
          return { resource, items: [], hasMore: false, failed: true };
        }
      }),
    ).then((data) => {
      if (!abort.signal.aborted) {
        setAreas(data);
        setLoading(false);
      }
    });
    return () => abort.abort();
  }, []);
  const profile = areas.find((area) => area.resource === "profile")?.items[0];
  const recent = areas
    .flatMap((area) =>
      area.items.map((row) => ({ row, resource: area.resource })),
    )
    .sort((a, b) => b.row.created_at.localeCompare(a.row.created_at))
    .slice(0, 5);
  const failed = areas.some((area) => area.failed);
  return (
    <>
      <div className="workspace-hero">
        <div>
          <span className="eyebrow">Your publishing desk</span>
          <h2>
            A clear picture.
            <br />A thoughtful presence.
          </h2>
          <p>
            Review the information you share, pick up a draft and keep the
            public portfolio current.
          </p>
          <Link className="button button-light" href="/admin/content">
            Manage content
            <Icon />
          </Link>
        </div>
        <div className="workspace-hero-symbol" aria-hidden="true">
          <Icon name="book" />
        </div>
      </div>
      <div className="workspace-stats">
        <div>
          <span>Public profile</span>
          <strong>
            {loading
              ? "Loading…"
              : areas.find((area) => area.resource === "profile")?.failed
                ? "Unavailable"
                : profile
                  ? profile.published
                    ? "Published"
                    : "Draft"
                  : "Not started"}
          </strong>
          <Link href="/admin/content/profile">Review profile ↗</Link>
        </div>
        <div>
          <span>Content areas</span>
          <strong>{contentResourceNames.length}</strong>
          <small>Profile, services, writing & more</small>
        </div>
        <div>
          <span>Appointment management</span>
          <strong>Staff schedule</strong>
          <Link href="/admin/appointments">Review appointments ↗</Link>
        </div>
      </div>
      <div className="workspace-section-heading">
        <h2>Content at a glance</h2>
        <Link href="/admin/guide">Workspace guide ↗</Link>
      </div>
      <p className="workspace-caption">
        Each area shows its newest five entries. A + means more entries are
        available in the editor.
      </p>
      {loading && <p role="status">Loading your content overview…</p>}
      {failed && (
        <p className="notice" role="status">
          Some content could not be loaded. Open its editor to retry or sign in
          again if your session expired.
        </p>
      )}
      <div className="area-overview-grid">
        {areas.map((area) => (
          <Link
            className="area-overview-card"
            href={`/admin/content/${area.resource}`}
            key={area.resource}
          >
            <div>
              <span className="icon-tile">
                <Icon
                  name={
                    area.resource === "clinics"
                      ? "pin"
                      : area.resource === "testimonials"
                        ? "heart"
                        : "book"
                  }
                />
              </span>
              <strong>
                {area.failed
                  ? "—"
                  : `${area.items.length}${area.hasMore ? "+" : ""}`}
              </strong>
            </div>
            <h3>{contentDefinitions[area.resource].title}</h3>
            <span>
              {area.failed
                ? "Temporarily unavailable"
                : area.items.length
                  ? "Open editor"
                  : "Add your first entry"}{" "}
              ↗
            </span>
          </Link>
        ))}
      </div>
      <div className="workspace-section-heading">
        <h2>Recent additions</h2>
        <Link href="/admin/content">All content ↗</Link>
      </div>
      {!loading && recent.length === 0 && (
        <div className="notice">
          <h3>A fresh start.</h3>
          <p>
            Create the doctor profile first, then add verified qualifications,
            clinic locations and services.
          </p>
        </div>
      )}
      <ul className="recent-content-list">
        {recent.map(({ row, resource }) => (
          <li key={`${resource}-${row.id}`}>
            <span className="recent-content-icon">
              <Icon name="book" />
            </span>
            <div>
              <strong>
                {String(row[contentDefinitions[resource].primary])}
              </strong>
              <span>
                {contentDefinitions[resource].title} ·{" "}
                {new Intl.DateTimeFormat("en-PK", {
                  dateStyle: "medium",
                  timeZone: "Asia/Karachi",
                }).format(new Date(row.created_at))}
              </span>
            </div>
            <span className="editor-status">
              {row.published ? "Marked published" : "Draft"}
            </span>
            <Link
              href={`/admin/content/${resource}/${row.id}/preview`}
              aria-label={`Preview ${String(row[contentDefinitions[resource].primary])}`}
            >
              Preview ↗
            </Link>
          </li>
        ))}
      </ul>
      <p className="workspace-caption">
        “Marked published” reflects the saved flag. Public visibility also
        depends on parent profiles, clinic activity, article dates and
        testimonial consent/moderation.
      </p>
    </>
  );
}
