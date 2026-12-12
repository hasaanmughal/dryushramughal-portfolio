import { z } from "zod";

export const nullableText = (max: number) =>
  z.string().trim().max(max).nullable().default(null);
export const requiredText = (max: number) => z.string().trim().min(1).max(max);
export const publicUrl = z
  .url()
  .max(2000)
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  })
  .nullable()
  .default(null);
export const published = z.boolean().default(false);
export const localDate = z.iso.date().nullable().default(null);
export const order = z.number().int().min(0).max(10000).default(0);
export const assetPath = z
  .string()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/,
  )
  .nullable()
  .default(null);
export const timestamp = z.iso.datetime({ offset: true });
