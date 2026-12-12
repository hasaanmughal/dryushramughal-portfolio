import Link from "next/link";
import Image from "next/image";
import { ProfessionalSummary } from "../../../components/site/professional-summary";
import { doctorDetails } from "../../../features/profile/personalization";
import { siteContent, recordText } from "../../../features/content/site-data";
import { PublicRecord } from "../../../features/content/public";
import { PageIntro, SectionHeading } from "../../../components/site/sections";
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
      <PageIntro label="Behind the Practice" title="Get to Know Your Doctor">
        <ProfessionalSummary text={doctorDetails.summary} />
      </PageIntro>
      <section className="about-section">
        <div className="portrait has-photo">
          <Image
            src="/images/thepersonbehindthecare%20img.jpg?v=2"
            alt="Dr Yushra at work"
            width={960}
            height={966}
            unoptimized
          />
        </div>
        <div className="about-copy">
          <span className="eyebrow">A Professional Introduction</span>
          <h2>A Little More About Me</h2>
          <div className="profile-biography">
            {(recordText(profile, "biography")
              ? recordText(profile, "biography").split(/\n\s*\n/)
              : doctorDetails.biography
            ).map((paragraph) => (
              <p className="preserve-text" key={paragraph}>
                {paragraph}
              </p>
            ))}
          </div>
          <h3 className="profile-contact-heading">Contact Details</h3>
          <address className="profile-contact">
            <a
              href={`mailto:${recordText(profile, "public_email") || doctorDetails.email}`}
            >
              {recordText(profile, "public_email") || doctorDetails.email}
            </a>
            <a
              href={`tel:${recordText(profile, "public_phone") || doctorDetails.phoneHref}`}
            >
              {recordText(profile, "public_phone") || doctorDetails.phone}
            </a>
            <span>{doctorDetails.location}</span>
          </address>
          <p style={{ marginTop: 28 }}>
            <Link className="button" href="/contact">
              Contact details
              <Icon />
            </Link>
          </p>
        </div>
      </section>
      <section className="page-section">
        <SectionHeading
          label="Qualifications"
          title="Professional Qualifications"
        />
        {qualifications.items.length ? (
          <div className="timeline">
            {qualifications.items.map((row) => (
              <PublicRecord key={row.id} resource="qualifications" row={row} />
            ))}
          </div>
        ) : (
          <div className="timeline">
            {doctorDetails.qualifications.map((qualification) => (
              <article key={qualification.title}>
                <h3>{qualification.title}</h3>
                <p>{qualification.detail}</p>
              </article>
            ))}
          </div>
        )}
      </section>
      <section className="page-section">
        <SectionHeading
          label="Professional Experience"
          title="Experience & Affiliations"
        />
        {experiences.items.length ? (
          <div className="timeline">
            {experiences.items.map((row) => (
              <PublicRecord key={row.id} resource="experiences" row={row} />
            ))}
          </div>
        ) : (
          <div className="timeline">
            {doctorDetails.experience.map((experience) => (
              <article key={experience}>
                <p>{experience}</p>
              </article>
            ))}
          </div>
        )}
      </section>
      <section className="page-section">
        <SectionHeading title="Professional Commitment" />
        <p className="profile-commitment">{doctorDetails.commitment}</p>
      </section>
      {profiles.unavailable && (
        <p className="notice" role="status">
          Public information is temporarily unavailable. Please try again later.
        </p>
      )}
    </main>
  );
}
