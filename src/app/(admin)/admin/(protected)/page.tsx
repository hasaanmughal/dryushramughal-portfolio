import { staffForPage } from "../../../../features/auth/server";
import { LogoutButton } from "../../../../features/auth/components/logout-button";

export default async function AdminPage() {
  const staff = await staffForPage();
  return (
    <main>
      <h1>Staff dashboard</h1>
      <p>Signed in as {staff.role}.</p>
      <p>
        Appointment management and content tools will be added in their planned
        phases.
      </p>
      {staff.role === "doctor" && (
        <p>
          <a href="/admin/access">Staff access information</a>
        </p>
      )}
      <LogoutButton />
    </main>
  );
}
