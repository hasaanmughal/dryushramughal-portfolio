import { doctorDetails } from "../../features/profile/personalization";
import { bookingChoices } from "../../features/appointments/choices";
import { BookingForm } from "../../features/appointments/components/booking-form";
import type { ContentRecord } from "../../features/content/model";
import { recordText } from "../../features/content/site-data";
import Image from "next/image";

export async function HomeBooking({
  profile,
}: {
  profile: ContentRecord | null;
}) {
  let choices;
  try {
    choices = await bookingChoices();
  } catch {
    choices = null;
  }
  const phone = recordText(profile, "public_phone") || doctorDetails.phone;
  const phoneHref =
    recordText(profile, "public_phone") || doctorDetails.phoneHref;
  const email = recordText(profile, "public_email") || doctorDetails.email;
  const enabled = process.env.APPOINTMENTS_ENABLED === "true";
  return (
    <section id="book" className="home-booking" aria-labelledby="booking-title">
      <div className="home-booking-aside">
        <div className="portrait has-photo booking-photo">
          <Image
            src="/images/bookappointment%20section%20img.jpg?v=2"
            alt="Dr Yushra preparing the dental light"
            width={960}
            height={799}
            unoptimized
          />
        </div>
        <div className="home-booking-details">
          <div>
            <h3>Visit details</h3>
            <p>Choose a clinic and date to see available consultation times.</p>
            <a className="text-link" href="/contact">
              Locations &amp; directions
            </a>
          </div>
          <div>
            <h3>Need a little help?</h3>
            {phone && (
              <p>
                <a href={`tel:${phoneHref}`}>{phone}</a>
              </p>
            )}
            {email && (
              <p>
                <a href={`mailto:${email}`}>{email}</a>
              </p>
            )}
            <p>
              Requests require staff confirmation. No payment is collected here.
            </p>
          </div>
        </div>
      </div>
      <div className="home-booking-panel">
        <span className="eyebrow">Plan your visit</span>
        <h2 id="booking-title">Book an appointment</h2>
        <p>Choose your visit, verify your email, and send your request.</p>
        {!enabled && (
          <p className="notice">
            Appointment requests are not yet available. This is a disabled
            preview; no contact information is submitted.
          </p>
        )}
        {choices ? (
          <BookingForm
            {...choices}
            enabled={enabled}
            siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          />
        ) : (
          <p className="notice" role="status">
            Booking information is temporarily unavailable. Please try again
            later or contact the clinic.
          </p>
        )}
      </div>
    </section>
  );
}
