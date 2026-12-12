import { LogoutButton } from "../../../../features/auth/components/logout-button";
import { AuthShell } from "../../../../components/site/auth-shell";
import Link from "next/link";

export default function AccessDeniedPage() {
  return (
    <AuthShell>
      <main>
        <h1>Access denied</h1>
        <p>
          This account does not have access to the requested area. Contact the
          site owner.
        </p>
        <Link className="text-link" href="/admin">
          Return to staff dashboard
        </Link>
        <p>
          <Link className="text-link" href="/admin/login">
            Staff sign in
          </Link>
        </p>
        <LogoutButton />
      </main>
    </AuthShell>
  );
}
