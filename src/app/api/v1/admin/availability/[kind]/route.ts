import type { NextRequest } from "next/server";
import { availabilityAdmin } from "../../../../../../features/appointments/handlers";
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ kind: string }> },
) {
  const { kind } = await context.params;
  if (kind !== "rules" && kind !== "exceptions")
    return Response.json(
      { error: { code: "NOT_FOUND", message: "Not found." } },
      { status: 404 },
    );
  return availabilityAdmin(request, kind);
}
export const POST = GET;
