import { z } from "zod";
import {
  profileSchema,
  qualificationSchema,
  experienceSchema,
} from "../profile/schemas";
import { clinicSchema } from "../clinics/schema";
import { serviceSchema } from "./service-schema";
import {
  articleSchema,
  publicationSchema,
  testimonialSchema,
} from "./editorial-schemas";
import { timestamp } from "./validation";

export const contentSchemas = {
  profile: profileSchema,
  qualifications: qualificationSchema,
  experiences: experienceSchema,
  clinics: clinicSchema,
  services: serviceSchema,
  articles: articleSchema,
  publications: publicationSchema,
  testimonials: testimonialSchema,
};
export type ContentResource = keyof typeof contentSchemas;
export const contentTables = {
  profile: "doctor_profile",
  qualifications: "qualifications",
  experiences: "experiences",
  clinics: "clinics",
  services: "services",
  articles: "articles",
  publications: "publications",
  testimonials: "testimonials",
} as const;
export type ContentTable = (typeof contentTables)[ContentResource];
export type ContentRecord = Record<string, unknown> & {
  id: string;
  updated_at: string;
  created_at: string;
};
export class ContentFailure extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
    message: string,
    public readonly fields?: string[],
  ) {
    super(message);
  }
}
export function resourceName(input: string): ContentResource {
  if (!Object.hasOwn(contentSchemas, input))
    throw new ContentFailure("NOT_FOUND", 404, "Content area not found.");
  return input as ContentResource;
}
export function parseContent(
  resource: ContentResource,
  input: unknown,
): Record<string, unknown> {
  const result = contentSchemas[resource].safeParse(input);
  if (!result.success)
    throw new ContentFailure(
      "VALIDATION_ERROR",
      400,
      "Check the highlighted content fields.",
      [
        ...new Set(
          result.error.issues.map((issue) =>
            String(issue.path[0] ?? "content"),
          ),
        ),
      ],
    );
  return result.data;
}
export function parseRecord(
  resource: ContentResource,
  input: unknown,
): ContentRecord {
  const result = contentSchemas[resource]
    .safeExtend({ id: z.uuid(), created_at: timestamp, updated_at: timestamp })
    .strip()
    .safeParse(input);
  if (!result.success)
    throw new ContentFailure(
      "SERVICE_UNAVAILABLE",
      503,
      "Content is temporarily unavailable.",
    );
  return result.data as ContentRecord;
}
export const recordId = z.uuid();
export const updateEnvelope = z
  .object({ content: z.unknown(), expected_updated_at: timestamp })
  .strict();
export function pagination(url: URL) {
  const parsed = z
    .object({
      page: z.coerce.number().int().min(0).max(10000).default(0),
      limit: z.coerce.number().int().min(1).max(50).default(20),
    })
    .safeParse({
      page: url.searchParams.get("page") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
    });
  if (!parsed.success)
    throw new ContentFailure(
      "VALIDATION_ERROR",
      400,
      "Use valid pagination values.",
    );
  return parsed.data;
}
