import { bookingChoices } from "../../../features/appointments/choices";
import { PublicUnavailable } from "../../../features/content/public";
import { PageIntro } from "../../../components/site/sections";
import { BookingForm } from "../../../features/appointments/components/booking-form";
export default async function BookingPage() {
  let choices;
  try {
    choices = await bookingChoices();
  } catch {
    return <PublicUnavailable />;
  }
  const enabled = process.env.APPOINTMENTS_ENABLED === "true";
  return (
    <main id="main-content" className="container page-main">
      <PageIntro label="Plan your visit" title="A thoughtful next step.">
        Choose a clinic and service, then an available local time. Requests
        require staff confirmation.
      </PageIntro>
      {!enabled && (
        <p className="notice">
          Appointment requests are not yet available. The form below is a
          disabled preview; no contact information is submitted.
        </p>
      )}
      <BookingForm
        {...choices}
        enabled={enabled}
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
      />
    </main>
  );
}
