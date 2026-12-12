import { z } from "zod";
import {
  nullableText,
  publicUrl,
  published,
  requiredText,
} from "../content/validation";
export const clinicSchema = z
  .object({
    name: requiredText(200),
    address: requiredText(1000),
    timezone: z
      .string()
      .max(100)
      .refine((value) => {
        try {
          new Intl.DateTimeFormat("en", { timeZone: value });
          return true;
        } catch {
          return false;
        }
      })
      .default("Asia/Karachi"),
    public_phone: nullableText(32),
    map_url: publicUrl,
    active: z.boolean().default(false),
    published,
  })
  .strict();
