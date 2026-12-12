import { caseStudies } from "../../features/content/case-studies";
import Link from "next/link";
import Image from "next/image";
import { doctorDetails } from "../../features/profile/personalization";
import { HomeBooking } from "../../components/site/home-booking";
import { ProfessionalSummary } from "../../components/site/professional-summary";
import { siteContent, recordText } from "../../features/content/site-data";
import { Icon, Pulse } from "../../components/site/icon";
import { Carousel } from "../../components/site/carousel";
import {
  SectionHeading,
  EmptyState,
  ServiceCard,
  FeeCard,
  ArticleCard,
  FaqList,
  ClinicCard,
} from "../../components/site/sections";

export const dynamic = "force-dynamic";
export default async function HomePage() {
  const [profiles, services, articles, publications, testimonials, clinics] =
    await Promise.all(
      (
        [
          "profile",
          "services",
          "articles",
          "publications",
          "testimonials",
          "clinics",
        ] as const
      ).map((resource) => siteContent(resource)),
    );
  const profile = profiles.items[0] ?? null;
  const name = recordText(profile, "display_name") || doctorDetails.name;
  const fees = services.items.filter((row) => typeof row.fee_pkr === "number");
  return (
    <main id="main-content">
      <section className="hero">
        <div className="hero-stripes" aria-hidden="true" />
        <div className="container hero-inner">
          <span className="eyebrow hero-eyebrow">
            A place to get to know your doctor
          </span>
          <h1 className="hero-title" aria-label="Meet Dr Yushra">
            <span className="hero-type-text" aria-hidden="true">
              Meet Dr Yushra
            </span>
          </h1>
          <div className="portrait hero-portrait hero-portrait-dr">
            <Image
              src="/images/hero%20img.png"
              alt="Dr Yushra"
              width={900}
              height={1600}
              priority
              unoptimized
            />
          </div>
          <div className="hero-caption">
            <span className="small-label">Professional portfolio</span>
            <p>
              {recordText(profile, "credentials") ||
                "Discover the person behind your care."}
            </p>
          </div>
          <div className="hero-bottom">
            <a
              className="button"
              href={
                process.env.APPOINTMENTS_ENABLED === "true"
                  ? "#book"
                  : "/contact"
              }
            >
              {process.env.APPOINTMENTS_ENABLED === "true"
                ? "Request an appointment"
                : "Contact the clinic"}
              <Icon />
            </a>
            <p>
              Get to know your doctor.
              <br />
              <span>Find your next step.</span>
            </p>
            <a className="scroll-cue" href="#about">
              Scroll to explore<span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </section>
      <div className="container home-sections">
        {profiles.unavailable && (
          <p className="notice" role="status">
            Public information is temporarily unavailable. Please try again
            later.
          </p>
        )}
        <section className="about-section" id="about">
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
            <span className="eyebrow">The person behind the care</span>
            <h2>About{name ? ` ${name}` : " your doctor"}</h2>
            <p className="about-statement">
              <ProfessionalSummary
                text={
                  recordText(profile, "biography").slice(0, 420) ||
                  doctorDetails.summary
                }
              />
            </p>
            <Link className="button" href="/about">
              More about me
              <Icon />
            </Link>
          </div>
        </section>
        <section>
          <SectionHeading
            title="Your next step, made simpler."
            description="Useful information, thoughtfully brought together."
          />
          <div className="benefit-grid">
            {[
              {
                title: "Get to know your doctor",
                text: "Explore published professional background and qualifications.",
                href: "/about",
                icon: "heart",
              },
              {
                title: "Explore services",
                text: "Find consultation details, durations and published fees.",
                href: "/services",
                icon: "shield",
              },
              {
                title: "Plan your visit",
                text: "Find clinic locations and public contact details.",
                href: "/contact",
                icon: "pin",
              },
              {
                title: "Read & discover",
                text: "Browse articles, insights and research publications.",
                href: "/blog",
                icon: "book",
              },
            ].map((item) => (
              <Link className="benefit-card" key={item.href} href={item.href}>
                <span className="icon-tile">
                  <Icon
                    name={item.icon as "heart" | "shield" | "pin" | "book"}
                  />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <Icon className="benefit-arrow" />
              </Link>
            ))}
          </div>
        </section>
        <section id="services">
          <SectionHeading
            label="Consultations & services"
            title="A clearer picture of your care."
            href="/services"
            link="All services"
          />
          {services.items.length ? (
            <div className="three-grid">
              {services.items.slice(0, 3).map((row, index) => (
                <ServiceCard key={row.id} row={row} index={index} />
              ))}
            </div>
          ) : (
            <EmptyState title="Service details are on their way.">
              Consultation information will appear here once it is published. In
              the meantime, check the contact page for clinic details.
            </EmptyState>
          )}
        </section>
        <HomeBooking profile={profile} />
        <section id="fees">
          <div className="center-heading">
            <span className="eyebrow">Know before you visit</span>
            <h2>Consultation fees</h2>
            <p>Published pricing, clearly presented in PKR.</p>
          </div>
          {fees.length ? (
            <div className="three-grid">
              {fees.slice(0, 3).map((row, index) => (
                <FeeCard key={row.id} row={row} featured={index === 1} />
              ))}
            </div>
          ) : (
            <EmptyState title="Ask the clinic about consultation fees.">
              Fees will be listed here when published. No payment is collected
              through this website.
            </EmptyState>
          )}
        </section>
        {services.items.length > 3 && (
          <Carousel
            title="Explore more services"
            description="Take a closer look at the published consultations available."
          >
            {services.items.slice(3).map((row, index) => (
              <ServiceCard key={row.id} row={row} index={index} />
            ))}
          </Carousel>
        )}
        <section className="contact-section">
          <div className="contact-art">
            <Pulse />
            <span className="icon-tile">
              <Icon name="pin" />
            </span>
            <p>
              A familiar place.
              <br />A clear way to connect.
            </p>
            <Link className="button button-light" href="/contact">
              Find clinic details
              <Icon />
            </Link>
          </div>
          <div className="contact-panel">
            <span className="eyebrow">Let’s connect</span>
            <h2>
              Find the right
              <br />
              way to reach out.
            </h2>
            <p>
              Browse clinic locations and contact details to help plan your
              visit.
            </p>
            {Boolean(profile?.public_phone) && (
              <a
                className="contact-detail"
                href={`tel:${recordText(profile, "public_phone")}`}
              >
                <Icon name="phone" />
                <span>{recordText(profile, "public_phone")}</span>
                <Icon />
              </a>
            )}
            {Boolean(profile?.public_email) && (
              <a
                className="contact-detail"
                href={`mailto:${recordText(profile, "public_email")}`}
              >
                <Icon name="mail" />
                <span>{recordText(profile, "public_email")}</span>
                <Icon />
              </a>
            )}
            <p className="booking-notice">
              <Icon name="clock" />
              {process.env.APPOINTMENTS_ENABLED === "true"
                ? "Appointment requests require staff confirmation."
                : "Appointment requests are not yet available."}
            </p>
            <Link className="button button-light" href="/contact">
              Contact information
              <Icon />
            </Link>
          </div>
        </section>
        {clinics.items.length > 0 && (
          <section>
            <SectionHeading
              label="Visit in person"
              title="Clinic locations"
              href="/contact"
              link="View locations"
            />
            <div className="three-grid">
              {clinics.items.slice(0, 3).map((row) => (
                <ClinicCard key={row.id} row={row} />
              ))}
            </div>
          </section>
        )}
        <section>
          <SectionHeading
            label="Read & reflect"
            title="Notes, insights & perspectives."
            href="/blog"
            link="All articles"
          />
          {articles.items.length ? (
            <div className="three-grid">
              {articles.items.slice(0, 3).map((row, index) => (
                <ArticleCard key={row.id} row={row} index={index} />
              ))}
            </div>
          ) : (
            <EmptyState title="A space for published insights.">
              New articles will appear here when they are ready. Explore the
              portfolio for other published professional information.
            </EmptyState>
          )}
        </section>
        {publications.items.length > 0 && (
          <section>
            <SectionHeading
              label="Professional work"
              title="Research & publications"
              href="/portfolio/publications"
            />
            <div className="publication-grid">
              {publications.items.slice(0, 2).map((row) => (
                <article className="publication-card" key={row.id}>
                  <Icon name="book" />
                  <h3>{recordText(row, "title")}</h3>
                  <p>{recordText(row, "citation")}</p>
                  {Boolean(row.external_url) && (
                    <a
                      className="text-link"
                      href={recordText(row, "external_url")}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Read publication
                      <Icon />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}
        <section id="case-studies">
          <SectionHeading
            label="A closer look"
            title="Case studies"
            href="/case-studies"
            link="View all case studies"
          />
          <div className="case-preview-grid">
            {caseStudies.map((study) => (
              <Link
                className="case-preview-card"
                href={`/case-studies#case-${study.slug}`}
                key={study.slug}
              >
                <Image
                  src={study.images[0]}
                  alt={`${study.title}, case study preview`}
                  width={600}
                  height={450}
                  unoptimized
                />
                <div>
                  <h3>{study.title}</h3>
                  <span>
                    {study.images.length} photos <Icon />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section className="faq-section">
          <div>
            <span className="eyebrow">A little more clarity</span>
            <h2>Any questions?</h2>
            <Link className="button" href="/faq">
              Common questions
              <Icon />
            </Link>
          </div>
          <FaqList />
        </section>
        {testimonials.items.length > 0 && (
          <Carousel
            title="Patient perspectives"
            description="Public feedback shared with consent and reviewed before publication."
          >
            {testimonials.items.map((row) => (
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
          </Carousel>
        )}
      </div>
    </main>
  );
}
