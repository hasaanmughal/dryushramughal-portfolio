import Link from "next/link";
import { caseStudies } from "../../../features/content/case-studies";
import { CaseStudyGallery } from "../../../components/site/case-study-gallery";
import { siteContent } from "../../../features/content/site-data";
import {
  PageIntro,
  SectionHeading,
  EmptyState,
} from "../../../components/site/sections";
import { PublicationCard } from "../../../components/site/publication-card";
import { Icon } from "../../../components/site/icon";
import styles from "./case-studies.module.css";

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
      <section className="page-section">
        <SectionHeading title="Educational case studies" />
        <nav
          className={styles.caseNavigation}
          aria-label="Case study galleries"
        >
          {caseStudies.map((study) => (
            <a key={study.slug} href={`#case-${study.slug}`}>
              {study.title}
              <span>{study.images.length} photos</span>
            </a>
          ))}
        </nav>
        <div className={styles.drafts}>
          {caseStudies.map((study, index) => (
            <article
              id={`case-${study.slug}`}
              key={study.slug}
              className={styles.draft}
            >
              <div className={styles.caseHeading}>
                <div>
                  <span className="eyebrow">
                    Case study {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{study.title}</h3>
                </div>
                <span>{study.images.length} photos</span>
              </div>
              {study.description && <p>{study.description}</p>}
              <CaseStudyGallery study={study} />
            </article>
          ))}
        </div>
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
