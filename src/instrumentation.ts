export async function register() {
  // Permit a credential-free placeholder. Any attempted integration requires all fields.
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.EMAIL_ENABLED === "true"
  ) {
    const { parseServerEnvironment } =
      await import("./lib/validation/environment");
    parseServerEnvironment(process.env);
  }
}
