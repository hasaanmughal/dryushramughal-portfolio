import { doctorDetails } from "../../../features/profile/personalization";
import {
  siteContent,
  siteProfile,
  recordText,
} from "../../../features/content/site-data";
import {
  PageIntro,
  ClinicCard,
  EmptyState,
  SectionHeading,
} from "../../../components/site/sections";
import { Icon, Pulse } from "../../../components/site/icon";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const [profile, clinics, services, query] = await Promise.all([
    siteProfile(),
    siteContent("clinics"),
    siteContent("services"),
    searchParams,
  ]);
  // Query strings are untrusted: show only a matching published service, never raw input.
  const selected = services.items.find((row) => row.id === query.service);
  const phone = recordText(profile, "public_phone") || doctorDetails.phone,
    email = recordText(profile, "public_email") || doctorDetails.email;
  return (
    <main id="main-content" className="container page-main">
      <PageIntro label="Let’s connect" title="A clear way to reach out.">
        Find published contact information and clinic locations to help plan
        your visit.
      </PageIntro>
      <section className="contact-section">
        <div className="contact-art">
          <Pulse />
          <span className="icon-tile">
            <Icon name="heart" />
          </span>
          <p>
            Let’s make your
            <br />
            next step easier.
          </p>
          <span className="small-label">
            Clinic information & contact details
          </span>
        </div>
        <div className="contact-panel">
          <span className="eyebrow">Contact information</span>
          <h2>
            Start with
            <br />a conversation.
          </h2>
          {selected && (
            <p className="notice">
              You’re viewing contact details for {recordText(selected, "name")}.
            </p>
          )}
          {phone && (
            <a
              className="contact-detail"
              href={`tel:${recordText(profile, "public_phone") || doctorDetails.phoneHref}`}
            >
              <Icon name="phone" />
              <span>{phone}</span>
              <Icon />
            </a>
          )}
          {email && (
            <a className="contact-detail" href={`mailto:${email}`}>
              <Icon name="mail" />
              <span>{email}</span>
              <Icon />
            </a>
          )}
          <p>{doctorDetails.location}</p>
          {!phone && !email && (
            <p>
              Public contact details will appear here once published. Check the
              clinic listings below for any available location-specific
              information.
            </p>
          )}
          <p className="booking-notice">
            <Icon name="clock" />
            {process.env.APPOINTMENTS_ENABLED === "true"
              ? "Appointment requests require staff confirmation."
              : "Appointment requests are not yet available."}
          </p>
          <p>
            Please do not send medical records or sensitive health information
            through this website.
          </p>
        </div>
      </section>
      <section className="page-section">
        <SectionHeading label="Visit in person" title="Clinic locations" />
        {clinics.items.length ? (
          <div className="three-grid">
            {clinics.items.map((row) => (
              <ClinicCard key={row.id} row={row} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={
              clinics.unavailable
                ? "Clinic information is temporarily unavailable."
                : "Clinic details are on their way."
            }
          >
            {clinics.unavailable
              ? "Please try again later."
              : "Published clinic locations will appear here. Opening hours will be added with appointment scheduling."}
          </EmptyState>
        )}
      </section>
    </main>
  );
}
