import type { NextRequest } from "next/server";
import { handleAuth } from "../../../../../features/auth/handlers";

export const POST = (request: NextRequest) => handleAuth(request, "logout");
