import Link from "next/link";
import { siteContent } from "../../../features/content/site-data";
import {
  PageIntro,
  SectionHeading,
  EmptyState,
} from "../../../components/site/sections";
import { PublicationCard } from "../../../components/site/publication-card";
import { Icon, Pulse } from "../../../components/site/icon";

export default async function CaseStudiesPage() {
  const publications = await siteContent("publications");
  return (
    <main id="main-content" className="container page-main">
      <PageIntro
        label="Learning through perspective"
        title="Case studies & published work."
      >
        A space for approved educational case studies and a closer look at
        published research.
      </PageIntro>
      <section className="editorial-banner">
        <div>
          <span className="eyebrow">Thoughtful learning</span>
          <h2>
            Context matters.
            <br />
            So does privacy.
          </h2>
          <p>
            Educational case studies will be shared here only when suitable for
            public publication. Private patient records are never displayed.
          </p>
        </div>
        <div className="editorial-symbol" aria-hidden="true">
          <Pulse />
          <Icon name="book" />
        </div>
      </section>
      <section className="page-section">
        <SectionHeading title="Educational case studies" />
        <EmptyState title="No case studies have been published yet.">
          Explore the research below in the meantime. Research publications are
          labelled separately and are not presented as patient case studies.
        </EmptyState>
      </section>
      <section className="page-section">
        <SectionHeading
          label="Related reading"
          title="Published research"
          href="/publications"
          link="Research library"
        />
        {publications.items.length ? (
          <div className="publication-grid">
            {publications.items.slice(0, 4).map((row, index) => (
              <PublicationCard key={row.id} row={row} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={
              publications.unavailable
                ? "Research is temporarily unavailable."
                : "Published work will appear here."
            }
          >
            {publications.unavailable
              ? "Please try again later."
              : "Verified research titles, citations and source links will be available once published."}
          </EmptyState>
        )}
      </section>
      <div className="reading-callout page-section">
        <Icon name="book" />
        <div>
          <h3>Looking for a shorter read?</h3>
          <p>Browse articles and professional insights in the journal.</p>
        </div>
        <Link className="button" href="/blog">
          Explore the journal
          <Icon />
        </Link>
      </div>
    </main>
  );
}
