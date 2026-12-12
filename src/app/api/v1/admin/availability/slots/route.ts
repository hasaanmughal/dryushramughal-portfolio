import { availability } from "../../../../../../features/appointments/handlers";
import type { NextRequest } from "next/server";
export const GET = (request: NextRequest) => availability(request, true);
