import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { loadLocalCaseStudies } from "@/features/content/local-case-studies";
import { privateHeaders } from "@/lib/security/auth-http";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string; photo: string }> },
) {
  const headers = new Headers();
  privateHeaders(headers);
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  const collection = await loadLocalCaseStudies(request.headers);
  const { slug, photo } = await params;
  const draft = collection?.drafts.find((item) => item.slug === slug);
  const image = /^[1-9]\d*$/.test(photo)
    ? draft?.images[Number(photo) - 1]
    : undefined;
  if (!collection || !draft || !image) {
    return new Response(null, { status: 404, headers });
  }

  try {
    const bytes = await readFile(join(collection.directory, draft.slug, image));
    headers.set("Content-Type", "image/jpeg");
    return new Response(new Uint8Array(bytes), { headers });
  } catch {
    return new Response(null, { status: 404, headers });
  }
}
