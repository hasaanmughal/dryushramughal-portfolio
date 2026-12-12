import Link from "next/link";
import { siteContent } from "../../../features/content/site-data";
import {
  PageIntro,
  ArticleCard,
  EmptyState,
} from "../../../components/site/sections";

export default async function BlogPage() {
  const { items, hasMore, unavailable } = await siteContent("articles");
  return (
    <main id="main-content" className="container page-main">
      <PageIntro label="The journal" title="Notes, insights & perspectives.">
        Explore published articles and professional perspectives at your own
        pace.
      </PageIntro>
      {items.length ? (
        <div className="three-grid">
          {items.map((row, index) => (
            <ArticleCard key={row.id} row={row} index={index} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            unavailable
              ? "Articles are temporarily unavailable."
              : "A little reading, coming soon."
          }
        >
          {unavailable
            ? "Please try again later."
            : "New articles will appear here once they are published."}
        </EmptyState>
      )}
      {hasMore && (
        <p className="pagination">
          <Link className="button" href="/portfolio/articles">
            Browse all articles
          </Link>
        </p>
      )}
      <p className="notice page-section">
        Published articles provide general information and do not replace advice
        from your treating clinician.
      </p>
    </main>
  );
}
