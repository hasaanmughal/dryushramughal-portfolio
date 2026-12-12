import "server-only";
import { readFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { z } from "zod";

const manifestSchema = z.array(
  z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string(),
    description: z.string().optional(),
    images: z.array(z.string().regex(/^[a-z0-9_-]+\.jpeg$/i)).min(1),
  }),
);

export async function loadLocalCaseStudies(headers: Pick<Headers, "get">) {
  const directory = process.env.LOCAL_CASE_STUDY_DRAFTS;
  const fetchSite = headers.get("sec-fetch-site");
  if (
    process.env.NODE_ENV !== "development" ||
    !directory ||
    !isAbsolute(directory) ||
    headers.get("host") !== "127.0.0.1:4312" ||
    (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none")
  ) {
    return null;
  }

  try {
    const manifest = await readFile(join(directory, "manifest.json"), "utf8");
    const drafts = manifestSchema.parse(JSON.parse(manifest));
    return { directory, drafts };
  } catch {
    return null;
  }
}
