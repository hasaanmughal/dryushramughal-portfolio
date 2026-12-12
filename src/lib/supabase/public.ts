import "server-only";
import { createClient } from "@supabase/supabase-js";
import { parsePublicEnvironment } from "../validation/environment";
import type { Database } from "../../types/database";

/** Anonymous public reads only; no cookies, session persistence or service key. */
export function createPublicClient() {
  const env = parsePublicEnvironment(process.env);
  return createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
    },
  );
}
