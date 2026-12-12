import "server-only";
import { NextRequest, NextResponse } from "next/server";
import type { CookieOptions } from "@supabase/ssr";
import {
  createSessionClient,
  authCookieOptions,
} from "../../lib/supabase/session";
import { parseAuthEnvironment } from "../../lib/validation/environment";
import { privateHeaders } from "../../lib/security/auth-http";
import { createAuthGateway } from "./gateway";

export function createRequestSession(request: NextRequest) {
  const env = parseAuthEnvironment(process.env);
  const pending = new Map<
    string,
    { name: string; value: string; options: CookieOptions }
  >();
  const client = createSessionClient({
    getAll: () => request.cookies.getAll(),
    setAll: (changes) => {
      for (const change of changes) {
        request.cookies.set(change.name, change.value);
        pending.set(change.name, {
          ...change,
          options: {
            ...change.options,
            ...authCookieOptions(env.NEXT_PUBLIC_SITE_URL),
            ...(change.value === "" || change.options.maxAge === 0
              ? { maxAge: 0 }
              : {}),
          },
        });
      }
    },
  });
  return {
    client,
    gateway: createAuthGateway(client),
    clearSession() {
      const names = new Set([
        ...request.cookies.getAll().map(({ name }) => name),
        ...pending.keys(),
      ]);
      for (const name of names) {
        if (
          name === "doctor-staff-session" ||
          name.startsWith("doctor-staff-session.")
        ) {
          pending.set(name, {
            name,
            value: "",
            options: {
              ...authCookieOptions(env.NEXT_PUBLIC_SITE_URL),
              maxAge: 0,
            },
          });
        }
      }
    },
    finish(response: Response) {
      const result = new NextResponse(response.body, {
        status: response.status,
        headers: response.headers,
      });
      for (const cookie of pending.values())
        result.cookies.set(cookie.name, cookie.value, cookie.options);
      // At least as strict as the SSR SDK cache headers, including on failures.
      privateHeaders(result.headers);
      return result;
    },
  };
}
