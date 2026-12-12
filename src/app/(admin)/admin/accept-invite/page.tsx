import { AuthForm } from "../../../../features/auth/components/auth-form";
import { AuthShell } from "../../../../components/site/auth-shell";

export default function AcceptInvitePage() {
  return (
    <AuthShell>
      <main>
        <h1>Accept staff invitation</h1>
        <p>
          Choose a password to activate your invited staff account. Do not share
          your invitation.
        </p>
        <AuthForm invite />
      </main>
    </AuthShell>
  );
}
