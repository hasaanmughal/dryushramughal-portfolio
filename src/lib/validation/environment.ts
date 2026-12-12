import { z } from "zod";

const deploymentUrl = z.url().refine((value) => {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" ||
      (url.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))
    );
  } catch {
    return false;
  }
});
const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: deploymentUrl,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: deploymentUrl,
});
const serverSchema = publicSchema
  .extend({
    SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().optional(),
    TURNSTILE_SECRET_KEY: z.string().optional(),
    EMAIL_ENABLED: z.enum(["true", "false"]).default("false"),
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().optional(),
    APPOINTMENTS_ENABLED: z.enum(["true", "false"]).default("false"),
    BOOKING_ABUSE_SECRET: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (
      env.APPOINTMENTS_ENABLED === "true" &&
      (!env.SUPABASE_SERVICE_ROLE_KEY ||
        !env.TURNSTILE_SECRET_KEY ||
        !env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
        !env.BOOKING_ABUSE_SECRET ||
        env.BOOKING_ABUSE_SECRET.length < 32)
    )
      ctx.addIssue({
        code: "custom",
        message: "Booking requires its security configuration",
        path: ["APPOINTMENTS_ENABLED"],
      });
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

// Phase 2 needs only public Supabase credentials; privileged/guest integrations
// validate their own keys when used instead of making login depend on them.
export const parseAuthEnvironment = parsePublicEnvironment;
