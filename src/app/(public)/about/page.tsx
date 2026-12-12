import Link from "next/link";
import { siteContent, recordText } from "../../../features/content/site-data";
import { PublicRecord } from "../../../features/content/public";
import {
  PageIntro,
  Portrait,
  EmptyState,
  SectionHeading,
} from "../../../components/site/sections";
import { Icon } from "../../../components/site/icon";

export default async function AboutPage() {
  const [profiles, qualifications, experiences] = await Promise.all([
    siteContent("profile"),
    siteContent("qualifications"),
    siteContent("experiences"),
  ]);
  const profile = profiles.items[0] ?? null;
  return (
    <main id="main-content" className="container page-main">
      <PageIntro
        label="Behind the practice"
        title={
          recordText(profile, "display_name") || "Get to know your doctor."
        }
      >
        Professional background, qualifications and experience.
      </PageIntro>
      <section className="about-section">
        <Portrait profile={profile} />
        <div className="about-copy">
          <span className="eyebrow">A professional introduction</span>
          <h2>A little more about me.</h2>
          {profile ? (
            <>
              <p className="about-statement">
                {recordText(profile, "credentials")}
              </p>
              <p className="preserve-text">
                {recordText(profile, "biography")}
              </p>
            </>
          ) : (
            <p className="about-statement">
              The professional profile will be available once published.
            </p>
          )}
          <p style={{ marginTop: 28 }}>
            <Link className="button" href="/contact">
              Contact details
              <Icon />
            </Link>
          </p>
        </div>
      </section>
      <section className="page-section">
        <SectionHeading title="Qualifications" />
        {qualifications.items.length ? (
          <div className="timeline">
            {qualifications.items.map((row) => (
              <PublicRecord key={row.id} resource="qualifications" row={row} />
            ))}
          </div>
        ) : (
          <EmptyState title="Professional qualifications">
            Verified qualifications will appear here when published.
          </EmptyState>
        )}
      </section>
      <section className="page-section">
        <SectionHeading title="Professional experience" />
        {experiences.items.length ? (
          <div className="timeline">
            {experiences.items.map((row) => (
              <PublicRecord key={row.id} resource="experiences" row={row} />
            ))}
          </div>
        ) : (
          <EmptyState title="Experience & affiliations">
            Published roles and affiliations will be listed here.
          </EmptyState>
        )}
      </section>
      {profiles.unavailable && (
        <p className="notice" role="status">
          Public information is temporarily unavailable. Please try again later.
        </p>
      )}
    </main>
  );
}
