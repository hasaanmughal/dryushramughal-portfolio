import { z } from "zod";
import {
  assetPath,
  localDate,
  nullableText,
  order,
  published,
  requiredText,
} from "../content/validation";

export const profileSchema = z
  .object({
    display_name: requiredText(160),
    biography: z.string().trim().max(20000).default(""),
    credentials: z.string().trim().max(2000).default(""),
    public_email: z.email().max(254).nullable().default(null),
    public_phone: nullableText(32),
    image_path: assetPath,
    published,
  })
  .strict();
export const qualificationSchema = z
  .object({
    degree: requiredText(300),
    institution: requiredText(300),
    awarded_on: localDate,
    sort_order: order,
    published,
  })
  .strict();
export const experienceSchema = z
  .object({
    position: requiredText(300),
    affiliation: requiredText(300),
    started_on: z.iso.date(),
    ended_on: localDate,
    sort_order: order,
    published,
  })
  .strict()
  .refine((value) => !value.ended_on || value.ended_on >= value.started_on, {
    path: ["ended_on"],
    message: "End date must follow start date.",
  });
