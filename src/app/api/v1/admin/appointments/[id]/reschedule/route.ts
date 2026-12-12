import type { NextRequest } from "next/server";
import { staffAppointments } from "../../../../../../../features/appointments/handlers";
export const POST = async (
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) => staffAppointments(request, (await context.params).id, "reschedule");
