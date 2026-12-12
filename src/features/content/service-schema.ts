import { z } from "zod";
import { published, requiredText } from "./validation";
export const serviceSchema = z
  .object({
    name: requiredText(200),
    description: z.string().trim().max(5000).default(""),
    duration_minutes: z.number().int().min(5).max(480),
    fee_pkr: z.number().int().min(0).max(2147483647).nullable().default(null),
    published,
  })
  .strict();
