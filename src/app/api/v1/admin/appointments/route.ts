import { staffAppointments } from "../../../../../features/appointments/handlers";
import type { NextRequest } from "next/server";
export const GET = (request: NextRequest) => staffAppointments(request);
export const POST = GET;
