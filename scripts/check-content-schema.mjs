import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";
try {
  const columns = JSON.parse(
    await readFile(".open-next/application-columns.json", "utf8"),
  );
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
  const results = [];
  for (const table of [
    "doctor_profile",
    "qualifications",
    "experiences",
    "clinics",
    "services",
    "articles",
    "publications",
    "testimonials",
  ]) {
    const { error, status } = await client
      .from(table)
      .select(columns[table].join(","))
      .limit(0);
    results.push({ table, columnsAccepted: !error, status });
  }
  console.log(JSON.stringify({ zeroRowProjectionChecks: results }));
  if (results.some((result) => !result.columnsAccepted)) process.exitCode = 1;
} catch {
  console.error(
    "Schema projection check failed; no provider details or credentials were printed.",
  );
  process.exitCode = 1;
}
