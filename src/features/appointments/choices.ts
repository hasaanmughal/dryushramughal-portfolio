import "server-only";
import { publishedContent } from "../content/public";
export async function bookingChoices() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL)
    return { clinics: [], services: [] };
  const [clinics, services] = await Promise.all([
    publishedContent("clinics", 0, 50),
    publishedContent("services", 0, 50),
  ]);
  return {
    clinics: clinics.items.map((row) => ({
      id: row.id,
      name: String(row.name),
      timezone: String(row.timezone),
    })),
    services: services.items.map((row) => ({
      id: row.id,
      name: String(row.name),
    })),
  };
}
