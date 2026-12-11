import { z } from "zod";

const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: z.url(),
});
const serverSchema = publicSchema
  .extend({
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1),
    TURNSTILE_SECRET_KEY: z.string().min(1),
    EMAIL_ENABLED: z.enum(["true", "false"]).default("false"),
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (
      env.EMAIL_ENABLED === "true" &&
      (!env.RESEND_API_KEY ||
        !env.EMAIL_FROM ||
        !z.email().safeParse(env.EMAIL_FROM).success)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Enabled email requires a key and sender email",
        path: ["EMAIL_ENABLED"],
      });
    }
  });

function validated<T>(
  schema: z.ZodType<T>,
  input: Record<string, string | undefined>,
): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    // Report field names only; never include supplied values or Zod issue payloads.
    throw new Error(
      `Invalid environment fields: ${[...new Set(result.error.issues.map((issue) => issue.path.join(".")))].join(", ")}`,
    );
  }
  return result.data;
}

export const parsePublicEnvironment = (
  input: Record<string, string | undefined>,
) => validated(publicSchema, input);
export const parseServerEnvironment = (
  input: Record<string, string | undefined>,
) => validated(serverSchema, input);
