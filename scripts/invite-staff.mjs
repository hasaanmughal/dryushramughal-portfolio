import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { mkdir, writeFile, chmod } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import path from "node:path";
import { InvitationFailure, provisionStaff } from "./lib/provision-staff.mjs";

// Trusted local operator only. No invitation endpoint or automatic email sender.
const prompt = createInterface({ input: stdin, output: stdout });
let stage = "configuration";
try {
  const env = z
    .object({
      NEXT_PUBLIC_SUPABASE_URL: z.url(),
      NEXT_PUBLIC_SITE_URL: z.url(),
      SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
    })
    .parse(process.env);
  const site = new URL(env.NEXT_PUBLIC_SITE_URL);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(site.hostname);
  if (site.protocol !== "https:" && !(local && site.protocol === "http:"))
    throw new Error("Invalid site origin");
  const email = z
    .email()
    .max(254)
    .parse((await prompt.question("Staff email: ")).trim());
  const role = z
    .enum(["doctor", "receptionist"])
    .parse((await prompt.question("Role (doctor/receptionist): ")).trim());
  const directory = path.resolve(".staff-invites");
  stage = "local_permissions";
  await mkdir(directory, { recursive: true, mode: 0o700 });
  if (process.platform === "win32") {
    const principal = execFileSync("whoami", [], { encoding: "utf8" }).trim();
    if (!principal) throw new Error("Unable to restrict invitation directory");
    execFileSync(
      "icacls",
      [directory, "/inheritance:r", "/grant:r", `${principal}:(OI)(CI)F`],
      { stdio: "pipe" },
    );
  } else {
    await chmod(directory, 0o700);
  }
  const client = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
  stage = "database_preflight";
  const invitationData = await provisionStaff(client, email, role);
  const invitation = new URL("/admin/accept-invite", site.origin);
  invitation.hash = new URLSearchParams({
    token_hash: invitationData.tokenHash,
  }).toString();
  const file = path.join(directory, `${invitationData.id}.txt`);
  stage = "invitation_file";
  await writeFile(file, invitation.href + "\n", { mode: 0o600, flag: "wx" });
  console.log(
    "Invitation saved in the restricted .staff-invites directory. Share it privately with the intended staff member, then securely remove the file. No email was sent.",
  );
} catch (error) {
  if (error instanceof InvitationFailure) stage = error.stage;
  // Provider errors and invite links may include secrets or staff identities.
  console.error(
    `Staff invitation setup failed at ${stage}. Inspect Auth users and staff_profiles in the trusted dashboard before retrying; no invitation link was printed.`,
  );
  process.exitCode = 1;
} finally {
  prompt.close();
}
