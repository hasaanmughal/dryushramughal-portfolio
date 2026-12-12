import "server-only";
import { notFound } from "next/navigation";
import { createPublicClient } from "../../lib/supabase/public";
import { contentRepository } from "./repository";
import { recordId, type ContentResource } from "./model";

export async function publicDetail(resource: ContentResource, id: string) {
  if (!recordId.safeParse(id).success) notFound();
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) notFound();
  // Anonymous RLS is authoritative even when a staff cookie accompanies navigation.
  let row;
  try {
    row = await contentRepository(createPublicClient()).find(resource, id);
  } catch {
    return { row: null, unavailable: true };
  }
  if (!row) notFound();
  return { row, unavailable: false };
}
