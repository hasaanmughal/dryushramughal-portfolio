import type { NextRequest } from "next/server";
import { staffAppointments } from "../../../../../../features/appointments/handlers";
type Context = { params: Promise<{ id: string }> };
export const GET = async (request: NextRequest, context: Context) =>
  staffAppointments(request, (await context.params).id);
export const PATCH = GET;
