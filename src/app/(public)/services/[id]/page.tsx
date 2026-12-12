import Link from "next/link";
import { publicDetail } from "../../../../features/content/public-detail";
import { recordText } from "../../../../features/content/site-data";
import { PublicUnavailable } from "../../../../features/content/public";
import { Icon } from "../../../../components/site/icon";
export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { row, unavailable } = await publicDetail(
    "services",
    (await params).id,
  );
  if (unavailable || !row) return <PublicUnavailable />;
  return (
    <main id="main-content" className="container page-main">
      <Link className="back-link" href="/services">
        Back to services
      </Link>
      <div className="service-detail-grid">
        <article>
          <span className="eyebrow">Consultation & service</span>
          <h1>{recordText(row, "name")}</h1>
          <div className="service-description preserve-text">
            {recordText(row, "description") ||
              "Please contact the clinic for more information about this service."}
          </div>
          <p className="notice">
            This page describes published service information. Your treating
            clinician can advise on care appropriate to you.
          </p>
        </article>
        <aside className="consultation-panel">
          <span className="icon-tile">
            <Icon name="clock" />
          </span>
          <h2>At a glance.</h2>
          <dl>
            <div>
              <dt>Consultation duration</dt>
              <dd>{Number(row.duration_minutes)} minutes</dd>
            </div>
            <div>
              <dt>Published fee</dt>
              <dd>
                {typeof row.fee_pkr === "number"
                  ? `PKR ${row.fee_pkr.toLocaleString("en-PK")}`
                  : "Ask the clinic"}
              </dd>
            </div>
          </dl>
          <Link
            className="button button-light"
            href={`/contact?service=${row.id}`}
          >
            Contact the clinic
            <Icon />
          </Link>
          <small>
            {process.env.APPOINTMENTS_ENABLED === "true"
              ? "Requests require staff confirmation. No online payment."
              : "Online booking and payment are not available."}
          </small>
        </aside>
      </div>
    </main>
  );
}
