import { AuthForm } from "../../../../features/auth/components/auth-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ unavailable?: string }>;
}) {
  const { unavailable } = await searchParams;
  return (
    <main>
      <h1>Staff sign in</h1>
      <p>
        Access is available to invited staff only. Contact the site owner for
        access or password recovery.
      </p>
      {unavailable && (
        <p role="status">
          Staff access is not configured or is temporarily unavailable.
        </p>
      )}
      <AuthForm />
    </main>
  );
}
