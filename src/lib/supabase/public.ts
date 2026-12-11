import "server-only";
import { createClient } from "@supabase/supabase-js";
import { parsePublicEnvironment } from "../validation/environment";

/** Anonymous public reads only; no cookies, session persistence or service key. */
export function createPublicClient() {
  const env = parsePublicEnvironment(process.env);
  return createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
}
