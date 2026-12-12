import "server-only";
import type { NextRequest } from "next/server";
import { parseAuthEnvironment } from "../../lib/validation/environment";
import {
  assertSameOrigin,
  authError,
  readAuthJson,
} from "../../lib/security/auth-http";
import { createRequestSession } from "./request-session";
import { acceptStaffInvite, loginStaff, requireStaff } from "./model";

type AuthAction = "login" | "logout" | "invite" | "session";
export async function handleAuth(request: NextRequest, action: AuthAction) {
  let session: ReturnType<typeof createRequestSession> | undefined;
  try {
    if (action !== "session") {
      const env = parseAuthEnvironment(process.env);
      assertSameOrigin(request, env.NEXT_PUBLIC_SITE_URL);
    }
    const input =
      action === "login" || action === "invite"
        ? await readAuthJson(request)
        : undefined;
    session = createRequestSession(request);
    let data;
    switch (action) {
      case "login":
        data = await loginStaff(session.gateway, input);
        break;
      case "invite":
        data = await acceptStaffInvite(session.gateway, input);
        break;
      // Logout remains possible even after staff access has been revoked.
      case "logout":
        await session.gateway.signOut();
        data = { signedOut: true };
        break;
      case "session":
        data = await requireStaff(session.gateway);
        break;
    }
    return session.finish(Response.json({ data }));
  } catch (error) {
    if (action !== "session") session?.clearSession();
    const response = authError(error);
    return session ? session.finish(response) : response;
  }
}
