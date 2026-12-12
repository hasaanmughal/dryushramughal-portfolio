import Link from "next/link";
import { publicDetail } from "../../../../features/content/public-detail";
import { recordText } from "../../../../features/content/site-data";
import { PublicUnavailable } from "../../../../features/content/public";
import { Icon } from "../../../../components/site/icon";
export default async function PublicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { row, unavailable } = await publicDetail(
    "publications",
    (await params).id,
  );
  if (unavailable || !row) return <PublicUnavailable />;
  return (
    <main id="main-content" className="container page-main">
      <article className="publication-detail">
        <Link className="back-link" href="/publications">
          Back to the research library
        </Link>
        <span className="eyebrow">Research publication</span>
        <h1>{recordText(row, "title")}</h1>
        <div className="publication-reading-grid">
          <section className="citation-panel">
            <span className="eyebrow">Citation & reference</span>
            <p className="preserve-text">{recordText(row, "citation")}</p>
          </section>
          <aside className="source-panel">
            <span className="icon-tile">
              <Icon name="book" />
            </span>
            <h2>Read at the source.</h2>
            <p>
              The original source provides the full publication and its context.
            </p>
            {row.external_url ? (
              <a
                className="button"
                href={recordText(row, "external_url")}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open publication
                <Icon />
              </a>
            ) : (
              <p className="notice">
                An external source link has not been published.
              </p>
            )}
          </aside>
        </div>
        <p className="notice page-section">
          This is a research reference, not a patient case record or individual
          medical advice. External websites have their own access and privacy
          practices.
        </p>
      </article>
    </main>
  );
}
