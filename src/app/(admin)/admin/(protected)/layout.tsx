import type { ReactNode } from "react";
import { staffForPage } from "../../../../features/auth/server";
import Link from "next/link";
import { LogoutButton } from "../../../../features/auth/components/logout-button";
import {
  contentDefinitions,
  contentResourceNames,
} from "../../../../features/content/definitions";

export default async function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const staff = await staffForPage();
  return (
    <>
      <a className="skip-link" href="#staff-content">
        Skip to workspace
      </a>
      <header className="admin-topbar">
        <Link className="wordmark" href="/admin">
          + Your workspace
        </Link>
        <Link href="/">View public website ↗</Link>
      </header>
      <div className="admin-workspace">
        <aside className="admin-sidebar">
          <p>{staff.role} workspace</p>
          <nav aria-label="Staff navigation">
            <Link href="/admin">Overview</Link>
            <Link href="/admin/appointments">Appointments</Link>
            <Link href="/admin/availability">Availability</Link>
            <Link href="/admin/guide">Workspace guide</Link>
            {staff.role === "doctor" && (
              <>
                <Link href="/admin/content">All content</Link>
                {contentResourceNames.map((resource) => (
                  <Link href={`/admin/content/${resource}`} key={resource}>
                    {contentDefinitions[resource].title}
                  </Link>
                ))}
                <Link href="/admin/media">Image library</Link>
                <Link href="/admin/access">Staff access</Link>
              </>
            )}
          </nav>
          <LogoutButton />
        </aside>
        <div id="staff-content" className="admin-content">
          {children}
        </div>
      </div>
    </>
  );
}
