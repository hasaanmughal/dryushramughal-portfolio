import { spawnSync } from "node:child_process";

// Keep explicitly empty values: PowerShell removes variables assigned ''.
// This prevents Next's dotenv loader from importing local live credentials.
const env = { ...process.env };
for (const key of [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "TURNSTILE_SECRET_KEY",
  "RESEND_API_KEY",
  "BREVO_API_KEY",
])
  env[key] = "";
env.EMAIL_ENABLED = "false";
env.APPOINTMENTS_ENABLED = "false";
env.RUN_LIVE_CMS = "false";
const build = process.argv.includes("--build");
const result = spawnSync(
  process.execPath,
  build
    ? ["node_modules/next/dist/bin/next", "build", "--webpack"]
    : [
        "node_modules/@playwright/test/cli.js",
        "test",
        ...process.argv.slice(2),
      ],
  { env, stdio: "inherit" },
);
process.exit(result.status ?? 1);
