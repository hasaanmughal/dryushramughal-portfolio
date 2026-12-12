import { staffForPage } from "../../../../features/auth/server";
import Link from "next/link";
import { LogoutButton } from "../../../../features/auth/components/logout-button";

export default async function AdminPage() {
  const staff = await staffForPage();
  return (
    <main>
      <h1>Staff dashboard</h1>
      <p>Signed in as {staff.role}.</p>
      <p>Appointment management will be added in Phase 4.</p>
      {staff.role === "doctor" && (
        <p>
          <Link href="/admin/content">Manage public content</Link> ·{" "}
          <Link href="/admin/media">Professional images</Link>
        </p>
      )}
      {staff.role === "doctor" && (
        <p>
          <a href="/admin/access">Staff access information</a>
        </p>
      )}
      <LogoutButton />
    </main>
  );
}
