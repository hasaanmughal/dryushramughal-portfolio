import { NextRequest, NextResponse } from "next/server";
import { createRequestSession } from "./features/auth/request-session";
import { privateHeaders } from "./lib/security/auth-http";

/** Refresh before Server Components, forwarding changed cookies to the render.
 * This is session maintenance only: pages and APIs independently authorize.
 */
export async function proxy(request: NextRequest) {
  try {
    const session = createRequestSession(request);
    await session.gateway.getUser();
    return session.finish(
      NextResponse.next({ request: { headers: request.headers } }),
    );
  } catch {
    // The protected page/API will fail closed with a safe unavailable response.
    const response = NextResponse.next();
    privateHeaders(response.headers);
    return response;
  }
}

export const config = { matcher: ["/admin/:path*", "/api/v1/admin/:path*"] };
