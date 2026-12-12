import { z } from "zod";
import {
  nullableText,
  publicUrl,
  published,
  requiredText,
  timestamp,
} from "./validation";
export const articleSchema = z
  .object({
    slug: z
      .string()
      .max(160)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    title: requiredText(300),
    body: z.string().trim().max(100000).default(""),
    seo_title: nullableText(160),
    seo_description: nullableText(500),
    published,
    published_at: timestamp.nullable().default(null),
  })
  .strict()
  .refine((value) => !value.published || value.published_at !== null, {
    path: ["published_at"],
    message: "Choose a publication date before publishing.",
  });
export const publicationSchema = z
  .object({
    title: requiredText(500),
    citation: requiredText(2000),
    external_url: publicUrl,
    published,
  })
  .strict();
export const testimonialSchema = z
  .object({
    display_name: requiredText(160),
    body: requiredText(2000),
    consent_granted: z.boolean().default(false),
    moderation_status: z
      .enum(["pending", "approved", "rejected"])
      .default("pending"),
    published,
  })
  .strict()
  .refine(
    (value) =>
      !value.published ||
      (value.consent_granted && value.moderation_status === "approved"),
    {
      path: ["published"],
      message: "Public testimonials require consent and approval.",
    },
  );
