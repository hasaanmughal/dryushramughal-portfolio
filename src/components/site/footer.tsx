import Link from "next/link";
import { Icon, Pulse } from "./icon";

export function SiteFooter({ name }: { name: string }) {
  return (
    <footer className="site-footer container">
      <div className="footer-connect">
        <Pulse className="footer-pulse" />
        <h2>
          Let’s connect.
          <br />
          Start a conversation.
        </h2>
        <Link className="button button-light" href="/contact">
          Find contact details <Icon />
        </Link>
      </div>
      <div className="footer-inner">
        <div className="footer-brand">
          <Link className="wordmark" href="/">
            {name}
          </Link>
          <p>
            Professional information.
            <br />
            All in one place.
          </p>
          <Link className="text-link" href="/contact">
            Get in touch <Icon />
          </Link>
        </div>
        <div>
          <h3>Explore</h3>
          <Link href="/blog">Blog & insights</Link>
          <Link href="/case-studies">Case studies</Link>
          <Link href="/publications">Publications</Link>
          <Link href="/resources">Resources</Link>
          <Link href="/faq">Common questions</Link>
        </div>
        <div>
          <h3>Quick links</h3>
          <Link href="/">Home</Link>
          <Link href="/about">About</Link>
          <Link href="/services">Services & fees</Link>
          <Link href="/clinics">Clinic locations</Link>
          <Link href="/#book">Appointment requests</Link>
          <Link href="/testimonials">Patient perspectives</Link>
        </div>
        <div>
          <h3>Information</h3>
          <Link href="/privacy">Privacy information</Link>
          <Link href="/admin/login">Staff sign in</Link>
          <span className="footer-note">
            {process.env.APPOINTMENTS_ENABLED === "true"
              ? "Requests require staff confirmation."
              : "Online booking is not yet available."}
          </span>
        </div>
        <p className="copyright">
          ©{" "}
          {new Intl.DateTimeFormat("en", {
            year: "numeric",
            timeZone: "Asia/Karachi",
          }).format(new Date())}{" "}
          {name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
