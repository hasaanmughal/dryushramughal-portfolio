import { publicContent } from "../../../../../features/content/handlers";
export async function GET(
  request: Request,
  context: { params: Promise<{ resource: string }> },
) {
  return publicContent(request, (await context.params).resource);
}
