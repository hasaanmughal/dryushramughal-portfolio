import { staffForPage } from "../../../../../features/auth/server";

export default async function AccessPage() {
  await staffForPage(["doctor"]);
  return (
    <main>
      <h1>Staff access information</h1>
      <p>
        Only the doctor can view this area. Staff provisioning is performed by a
        trusted operator; roles cannot be assigned from an account profile.
      </p>
      <a href="/admin">Return to staff dashboard</a>
    </main>
  );
}
