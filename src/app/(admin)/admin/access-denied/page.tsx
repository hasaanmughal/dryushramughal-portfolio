import { LogoutButton } from "../../../../features/auth/components/logout-button";

export default function AccessDeniedPage() {
  return (
    <main>
      <h1>Access denied</h1>
      <p>
        This account does not have access to the requested area. Contact the
        site owner.
      </p>
      <a href="/admin">Return to staff dashboard</a>
      <p>
        <a href="/admin/login">Staff sign in</a>
      </p>
      <LogoutButton />
    </main>
  );
}
