import type { NextRequest } from "next/server";
import { adminContent } from "../../../../../../features/content/handlers";
type Context = { params: Promise<{ resource: string }> };
export async function GET(request: NextRequest, context: Context) {
  return adminContent(request, (await context.params).resource);
}
export async function POST(request: NextRequest, context: Context) {
  return adminContent(request, (await context.params).resource);
}
