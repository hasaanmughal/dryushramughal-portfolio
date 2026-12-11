import "server-only";
import {
  createServerClient,
  type CookieMethodsServer,
  type CookieOptions,
} from "@supabase/ssr";
import { parseAuthEnvironment } from "../validation/environment";
import type { StaffDatabase } from "../../types/database";

export function authCookieOptions(siteUrl: string): CookieOptions {
  return {
    httpOnly: true,
    secure: new URL(siteUrl).protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  };
}

/** Server-only sessions; no browser Supabase client or localStorage tokens. */
export function createSessionClient(cookies: CookieMethodsServer) {
  const env = parseAuthEnvironment(process.env);
  return createServerClient<StaffDatabase>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookieOptions: {
        name: "doctor-staff-session",
        ...authCookieOptions(env.NEXT_PUBLIC_SITE_URL),
      },
      cookies,
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
    },
  );
}
