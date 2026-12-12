import { staffForPage } from "../../../../features/auth/server";
import Link from "next/link";
import { Icon } from "../../../../components/site/icon";
import { DashboardOverview } from "../../../../features/content/components/dashboard-overview";

export default async function AdminPage() {
  const staff = await staffForPage();
  return (
    <main>
      <span className="eyebrow">A little clarity, behind the scenes</span>
      <h1>Welcome to your workspace.</h1>
      <p>
        Signed in as {staff.role}. Keep your public information current, clear
        and ready to share.
      </p>
      {staff.role === "doctor" ? (
        <DashboardOverview />
      ) : (
        <div className="dashboard-grid">
          <Link className="dashboard-card" href="/admin/guide">
            <Icon name="book" />
            <h2>Your workspace guide</h2>
            <p>
              Understand your role and find what is available in this workspace.
            </p>
            <span className="text-link">
              Read the guide
              <Icon />
            </span>
          </Link>
          <Link className="dashboard-card" href="/">
            <Icon name="heart" />
            <h2>Public website</h2>
            <p>Browse published professional information and clinic details.</p>
            <span className="text-link">
              View the website
              <Icon />
            </span>
          </Link>
        </div>
      )}
      <div className="reading-callout page-section">
        <Icon name="clock" />
        <div>
          <h2>Your scheduling workspace</h2>
          <p>
            Review appointments and clinic availability. Appointment writes
            remain disabled until setup and approval are complete.
          </p>
        </div>
        <Link className="button" href="/admin/appointments">
          Open schedule
          <Icon />
        </Link>
      </div>
    </main>
  );
}
