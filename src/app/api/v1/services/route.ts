import { publicContent } from "../../../../features/content/handlers";
export const GET = (request: Request) => publicContent(request, "services");
