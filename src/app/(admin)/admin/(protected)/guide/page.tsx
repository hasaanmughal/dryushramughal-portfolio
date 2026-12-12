import Link from "next/link";
import { staffForPage } from "../../../../../features/auth/server";
import { Icon } from "../../../../../components/site/icon";
export default async function WorkspaceGuide() {
  const staff = await staffForPage();
  return (
    <main>
      <span className="eyebrow">A little help behind the scenes</span>
      <h1>Your workspace guide.</h1>
      <p>
        Start small, review carefully and share only what belongs on a public
        professional website.
      </p>
      <div className="guide-steps">
        {[
          {
            title: "Begin with the profile",
            text: "Create the doctor profile before qualifications and experience. Use verified credentials and public contact details only.",
          },
          {
            title: "Build your public information",
            text: "Add clinic addresses, services, whole-PKR fees, articles and research citations. Entries start as drafts.",
          },
          {
            title: "Review before publishing",
            text: "Use the staff-only preview to check saved content. Publishing an article requires a publication date; testimonials require consent and approval.",
          },
          {
            title: "Check the public website",
            text: "The public site shows only eligible content. Unpublished parents hide qualifications and experience; inactive clinics and future-dated articles stay hidden.",
          },
        ].map((step, index) => (
          <article key={step.title}>
            <span className="guide-number">0{index + 1}</span>
            <div>
              <h2>{step.title}</h2>
              <p>{step.text}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="workspace-help-grid">
        <section className="notice">
          <Icon name="shield" />
          <h2>Images are public immediately.</h2>
          <p>
            Upload approved professional images only. Never upload patient
            photos, medical documents or private evidence. Remove a profile
            photo selection before deleting its image.
          </p>
        </section>
        <section className="notice">
          <Icon name="clock" />
          <h2>Scheduling has its own workspace.</h2>
          <p>
            Use Appointments for requests, walk-ins and status history, and
            Availability for working hours and closures. Writes stay disabled
            until setup and approval. Inquiry and notification workflows remain
            unavailable.
          </p>
        </section>
      </div>
      <p className="notice">
        Your role: {staff.role}.{" "}
        {staff.role === "doctor"
          ? "You can manage public content and images. Staff provisioning remains a trusted operator task."
          : "Content editing and publication are restricted to the doctor. You can review scheduling and manage appointments when booking is enabled; availability changes remain doctor-only."}
      </p>
      {staff.role === "doctor" && (
        <p>
          <Link className="button" href="/admin/content">
            Open content areas
            <Icon />
          </Link>
        </p>
      )}
    </main>
  );
}
