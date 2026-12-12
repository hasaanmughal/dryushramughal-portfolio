import "server-only";
import Image from "next/image";
import { createPublicClient } from "../../lib/supabase/public";
import { contentRepository } from "./repository";
import { contentDefinitions } from "./definitions";
import type { ContentRecord, ContentResource } from "./model";

export async function publishedContent(
  resource: ContentResource,
  page = 0,
  limit = 20,
) {
  return contentRepository(createPublicClient()).list(
    resource,
    page,
    limit,
    true,
  );
}
const text = (row: ContentRecord, field: string) =>
  typeof row[field] === "string" ? String(row[field]) : "";
export function PublicRecord({
  resource,
  row,
}: {
  resource: ContentResource;
  row: ContentRecord;
}) {
  const paragraph = (field: string) =>
    row[field] ? (
      <p style={{ whiteSpace: "pre-wrap" }}>{text(row, field)}</p>
    ) : null;
  if (resource === "profile") {
    const imageUrl = row.image_path
      ? createPublicClient()
          .storage.from("professional-assets")
          .getPublicUrl(String(row.image_path)).data.publicUrl
      : null;
    return (
      <section>
        <h2>{text(row, "display_name")}</h2>
        {imageUrl && (
          <Image
            src={imageUrl}
            width={240}
            height={240}
            alt={`${text(row, "display_name")} professional portrait`}
            unoptimized
          />
        )}
        {paragraph("credentials")}
        {paragraph("biography")}
        {Boolean(row.public_email) && (
          <p>
            <a href={`mailto:${text(row, "public_email")}`}>
              {text(row, "public_email")}
            </a>
          </p>
        )}
        {Boolean(row.public_phone) && (
          <p>
            <a href={`tel:${text(row, "public_phone")}`}>
              {text(row, "public_phone")}
            </a>
          </p>
        )}
      </section>
    );
  }
  if (resource === "qualifications")
    return (
      <article>
        <h3>{text(row, "degree")}</h3>
        {paragraph("institution")}
        {paragraph("awarded_on")}
      </article>
    );
  if (resource === "experiences")
    return (
      <article>
        <h3>{text(row, "position")}</h3>
        {paragraph("affiliation")}
        <p>
          {text(row, "started_on")} — {text(row, "ended_on") || "Present"}
        </p>
      </article>
    );
  if (resource === "clinics")
    return (
      <article>
        <h3>{text(row, "name")}</h3>
        {paragraph("address")}
        {paragraph("public_phone")}
        <p>Timezone: {text(row, "timezone")}</p>
        {Boolean(row.map_url) && (
          <a href={text(row, "map_url")} rel="noreferrer">
            Directions
          </a>
        )}
      </article>
    );
  if (resource === "services")
    return (
      <article>
        <h3>{text(row, "name")}</h3>
        {paragraph("description")}
        <p>Duration: {Number(row.duration_minutes)} minutes</p>
        {typeof row.fee_pkr === "number" && (
          <p>Fee: PKR {row.fee_pkr.toLocaleString("en-PK")}</p>
        )}
      </article>
    );
  if (resource === "articles")
    return (
      <article>
        <h3>
          <a href={`/articles/${text(row, "slug")}`}>{text(row, "title")}</a>
        </h3>
        {paragraph("seo_description")}
      </article>
    );
  if (resource === "publications")
    return (
      <article>
        <h3>{text(row, "title")}</h3>
        {paragraph("citation")}
        {Boolean(row.external_url) && (
          <a href={text(row, "external_url")} rel="noreferrer">
            View publication
          </a>
        )}
      </article>
    );
  return (
    <figure>
      <blockquote style={{ whiteSpace: "pre-wrap" }}>
        {text(row, "body")}
      </blockquote>
      <figcaption>{text(row, "display_name")}</figcaption>
    </figure>
  );
}
export function PublicUnavailable() {
  return (
    <main id="main-content" className="container page-main">
      <h1>Doctor portfolio</h1>
      <p>
        Public information is temporarily unavailable. Please try again later.
      </p>
    </main>
  );
}
export function PublicContentSection({
  resource,
  items,
}: {
  resource: ContentResource;
  items: ContentRecord[];
}) {
  return (
    <section className="page-section">
      <h2>{contentDefinitions[resource].title}</h2>
      {items.length ? (
        <div className="content-list">
          {items.map((row) => (
            <PublicRecord key={row.id} resource={resource} row={row} />
          ))}
        </div>
      ) : (
        <p>No published entries yet.</p>
      )}
    </section>
  );
}
