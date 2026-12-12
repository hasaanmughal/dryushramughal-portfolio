import Link from "next/link";
import { PageIntro } from "../../../components/site/sections";
export default function PrivacyPage() {
  return (
    <main id="main-content" className="container page-main">
      <PageIntro label="Website information" title="Your privacy matters.">
        Information about the current website. A full operating policy must be
        approved before appointment requests launch.
      </PageIntro>
      <div className="prose">
        <h2>Public information</h2>
        <p>
          You can browse published professional information without creating an
          account. Professional images uploaded for public display are publicly
          accessible.
        </p>
        <h2>Appointments and messages</h2>
        <p>
          The appointment page shows whether requests are enabled. When enabled,
          requests collect a name, phone number, optional email, clinic, service
          and time for scheduling. Cloudflare Turnstile verifies submissions.
          Contact-form submissions and newsletter subscriptions are not enabled.
          Do not submit medical records, diagnoses or other sensitive health
          information through this website.
        </p>
        <h2>Staff access</h2>
        <p>
          Invited staff use essential session cookies to access protected
          administration pages. These cookies support sign-in, session renewal
          and sign-out. Public visitors are not asked to sign in.
        </p>
        <h2>Third-party services and links</h2>
        <p>
          The website uses Supabase for published content, images and staff
          authentication. Links to maps, research or other external websites
          take you to services with their own privacy practices. Hosting
          providers may process technical request information to operate their
          services.
        </p>
        <h2>Questions</h2>
        <p>
          For available public contact details, visit the{" "}
          <Link className="text-link" href="/contact">
            contact page
          </Link>
          . Data location, retention and patient-use arrangements remain subject
          to owner review before booking is enabled.
        </p>
      </div>
    </main>
  );
}
