import "server-only";
import { createClient } from "@supabase/supabase-js";
import { parseServerEnvironment } from "../validation/environment";

/** Bypasses RLS. Future callers must validate input and authorization first. */
export function createServiceClient() {
  const env = parseServerEnvironment(process.env);
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Invalid environment fields: SUPABASE_SERVICE_ROLE_KEY");
  }
  return createClient(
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
}
