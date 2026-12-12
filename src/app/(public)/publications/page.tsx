import Link from "next/link";
import { siteContent } from "../../../features/content/site-data";
import { PageIntro, EmptyState } from "../../../components/site/sections";
import { PublicationCard } from "../../../components/site/publication-card";
export default async function PublicationsPage() {
  const result = await siteContent("publications");
  return (
    <main id="main-content" className="container page-main">
      <PageIntro label="The research library" title="Published work, in focus.">
        Verified publication titles, citations and links to their original
        sources.
      </PageIntro>
      <div className="library-navigation">
        <Link className="library-tab" href="/blog">
          Articles
        </Link>
        <span className="library-tab selected" aria-current="page">
          Publications
        </span>
        <Link className="library-tab" href="/case-studies">
          Case studies
        </Link>
      </div>
      {result.items.length ? (
        <div className="publication-grid">
          {result.items.map((row, index) => (
            <PublicationCard key={row.id} row={row} index={index} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            result.unavailable
              ? "The research library is temporarily unavailable."
              : "The library is taking shape."
          }
        >
          {result.unavailable
            ? "Please try again later."
            : "Publications will appear here once their details have been reviewed and published."}
        </EmptyState>
      )}
      {result.hasMore && (
        <p className="pagination">
          <Link className="button" href="/portfolio/publications">
            Browse all publications
          </Link>
        </p>
      )}
    </main>
  );
}
