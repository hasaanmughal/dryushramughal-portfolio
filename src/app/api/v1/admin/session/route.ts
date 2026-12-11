import type { NextRequest } from "next/server";
import { handleAuth } from "../../../../../features/auth/handlers";

export const dynamic = "force-dynamic";
export const GET = (request: NextRequest) => handleAuth(request, "session");
