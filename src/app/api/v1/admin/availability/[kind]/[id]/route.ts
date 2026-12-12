import type { NextRequest } from "next/server";
import { availabilityAdmin } from "../../../../../../../features/appointments/handlers";
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ kind: string; id: string }> },
) {
  const { kind, id } = await context.params;
  if (kind !== "rules" && kind !== "exceptions")
    return Response.json(
      { error: { code: "NOT_FOUND", message: "Not found." } },
      { status: 404 },
    );
  return availabilityAdmin(request, kind, id);
}
export const DELETE = PUT;
