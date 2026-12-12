import Link from "next/link";
import { siteContent, recordText } from "../../../features/content/site-data";
import { PageIntro, EmptyState } from "../../../components/site/sections";
export default async function TestimonialsPage() {
  const result = await siteContent("testimonials");
  return (
    <main id="main-content" className="container page-main">
      <PageIntro label="Shared with consent" title="Patient perspectives.">
        Public feedback that has been reviewed and approved for display. No
        ratings or outcomes are inferred.
      </PageIntro>
      {result.items.length ? (
        <div className="review-grid">
          {result.items.map((row) => (
            <figure className="review-card" key={row.id}>
              <span className="quote-mark" aria-hidden="true">
                “
              </span>
              <blockquote>{recordText(row, "body")}</blockquote>
              <figcaption>
                {recordText(row, "display_name")}
                <small>Shared with consent</small>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            result.unavailable
              ? "Feedback is temporarily unavailable."
              : "A space for shared perspectives."
          }
        >
          {result.unavailable
            ? "Please try again later."
            : "Consented, approved feedback will appear here once published."}
        </EmptyState>
      )}
      {result.hasMore && (
        <p className="pagination">
          <Link className="button" href="/portfolio/testimonials">
            Browse all feedback
          </Link>
        </p>
      )}
    </main>
  );
}
