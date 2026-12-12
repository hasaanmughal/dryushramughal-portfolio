import Link from "next/link";
import { siteContent } from "../../../features/content/site-data";
import {
  PageIntro,
  ClinicCard,
  EmptyState,
} from "../../../components/site/sections";
import { Icon } from "../../../components/site/icon";
export default async function ClinicsPage() {
  const clinics = await siteContent("clinics");
  return (
    <main id="main-content" className="container page-main">
      <PageIntro label="Plan your visit" title="Find your way to the clinic.">
        Published locations, directions and contact details in one place.
      </PageIntro>
      <div className="visit-note">
        <Icon name="pin" />
        <p>
          Contact the clinic before visiting to confirm arrangements.{" "}
          {process.env.APPOINTMENTS_ENABLED === "true"
            ? "Online requests require staff confirmation."
            : "Online appointment requests are not yet available."}
        </p>
      </div>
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
              : "Locations will be shared here."
          }
        >
          {clinics.unavailable
            ? "Please try again later."
            : "Approved clinic details will appear once published."}
        </EmptyState>
      )}
      {clinics.hasMore && (
        <p className="pagination">
          <Link className="button" href="/portfolio/clinics">
            All clinic locations
          </Link>
        </p>
      )}
      <div className="reading-callout page-section">
        <Icon name="phone" />
        <div>
          <h3>Prefer to get in touch first?</h3>
          <p>Find available public phone and email details.</p>
        </div>
        <Link className="button" href="/contact">
          Contact information
          <Icon />
        </Link>
      </div>
    </main>
  );
}
