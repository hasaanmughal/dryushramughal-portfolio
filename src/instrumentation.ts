export async function register() {
  // Permit a credential-free placeholder; configured auth requires its public keys.
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.APPOINTMENTS_ENABLED === "true" ||
    process.env.EMAIL_ENABLED === "true"
  ) {
    const { parseServerEnvironment } =
      await import("./lib/validation/environment");
    parseServerEnvironment(process.env);
  }
}
