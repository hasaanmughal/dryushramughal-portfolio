import Link from "next/link";
import { siteContent } from "../../../features/content/site-data";
import {
  PageIntro,
  ServiceCard,
  FeeCard,
  EmptyState,
  SectionHeading,
} from "../../../components/site/sections";
import { Icon } from "../../../components/site/icon";

export default async function ServicesPage() {
  const { items, hasMore, unavailable } = await siteContent("services");
  const fees = items.filter((row) => typeof row.fee_pkr === "number");
  return (
    <main id="main-content" className="container page-main">
      <PageIntro label="Consultations & services" title="Find your next step.">
        Explore published consultation information and fees before contacting
        the clinic.
      </PageIntro>
      {unavailable ? (
        <EmptyState title="Service information is temporarily unavailable.">
          Please try again later. No request has been submitted.
        </EmptyState>
      ) : items.length ? (
        <div className="three-grid">
          {items.map((row, index) => (
            <ServiceCard key={row.id} row={row} index={index} />
          ))}
        </div>
      ) : (
        <EmptyState title="Service details are on their way.">
          Consultation information will appear here once it is published.
        </EmptyState>
      )}
      {hasMore && (
        <p className="pagination">
          <Link className="button button-outline" href="/portfolio/services">
            Browse every service
            <Icon />
          </Link>
        </p>
      )}
      <section className="page-section" id="fees">
        <SectionHeading
          title="Consultation fees"
          description="Fees are shown in Pakistani rupees. Where no fee is published, contact the clinic directly."
        />
        {fees.length ? (
          <div className="three-grid">
            {fees.map((row, index) => (
              <FeeCard key={row.id} row={row} featured={index % 3 === 1} />
            ))}
          </div>
        ) : (
          <EmptyState title="Please ask the clinic about fees.">
            No consultation prices have been published yet.
          </EmptyState>
        )}
      </section>
      <aside className="notice page-section">
        <p>
          {process.env.APPOINTMENTS_ENABLED === "true"
            ? "Appointment requests require staff confirmation."
            : "Appointment requests are not yet available."}{" "}
          This website does not accept payments.
        </p>
        <Link className="text-link" href="/contact">
          Find contact details
          <Icon />
        </Link>
      </aside>
    </main>
  );
}
