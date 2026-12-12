import "server-only";
import { cache } from "react";
import { publishedContent } from "./public";
import type { ContentResource, ContentRecord } from "./model";
import { createPublicClient } from "../../lib/supabase/public";

// Request-local deduplication only. No shared cache can retain withdrawn content.
export const siteContent = cache(async (resource: ContentResource) => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL)
    return { items: [] as ContentRecord[], hasMore: false, unavailable: false };
  try {
    return {
      ...(await publishedContent(resource, 0, resource === "profile" ? 1 : 12)),
      unavailable: false,
    };
  } catch {
    return { items: [] as ContentRecord[], hasMore: false, unavailable: true };
  }
});
export const siteProfile = cache(
  async () => (await siteContent("profile")).items[0] ?? null,
);
export const recordText = (
  row: ContentRecord | null | undefined,
  key: string,
) => (typeof row?.[key] === "string" ? String(row[key]) : "");
export function profilePhoto(profile: ContentRecord | null) {
  const path = recordText(profile, "image_path");
  return path
    ? createPublicClient()
        .storage.from("professional-assets")
        .getPublicUrl(path).data.publicUrl
    : null;
}
