import type { NextRequest } from "next/server";
import { adminContent } from "../../../../../../../features/content/handlers";
type Context = { params: Promise<{ resource: string; id: string }> };
async function handle(request: NextRequest, context: Context) {
  const { resource, id } = await context.params;
  return adminContent(request, resource, id);
}
export const GET = handle;
export const PUT = handle;
export const DELETE = handle;
