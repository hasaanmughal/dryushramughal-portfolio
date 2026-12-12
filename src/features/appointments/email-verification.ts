import "server-only";
import { z } from "zod";
import type { NextRequest } from "next/server";
import { createServiceClient } from "../../lib/supabase/service";
import {
  assertSameOrigin,
  readJsonBody,
  privateHeaders,
} from "../../lib/security/auth-http";
import { abuseKey, verifyTurnstile } from "../../lib/security/turnstile";
import { parseAuthEnvironment } from "../../lib/validation/environment";
import {
  emailEnvironment,
  sendBookingCode,
} from "../../lib/notifications/brevo";
import { ContentFailure } from "../content/model";
import { AuthFailure } from "../auth/model";
import { contentError } from "../content/handlers";

export const emailAddress = z
  .email()
  .max(254)
  .transform((value) => value.toLowerCase());
const requestSchema = z
  .object({ email: emailAddress, turnstile_token: z.string().min(1).max(2048) })
  .strict();
const verifySchema = z
  .object({
    email: emailAddress,
    id: z.uuid(),
    code: z.string().regex(/^\d{6}$/),
  })
  .strict();

export async function hashProof(value: string) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
    ),
  )
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
}
export function newCode() {
  // Rejection sampling avoids modulo bias for six-digit codes, including leading zeros.
  let value: number;
  do {
    value = crypto.getRandomValues(new Uint32Array(1))[0];
  } while (value >= 4294000000);
  return String(value % 1000000).padStart(6, "0");
}
function settings(request: NextRequest) {
  if (process.env.APPOINTMENTS_ENABLED !== "true")
    throw new ContentFailure(
      "BOOKING_DISABLED",
      503,
      "Appointment requests are not enabled yet.",
    );
  const env = parseAuthEnvironment(process.env);
  assertSameOrigin(request, env.NEXT_PUBLIC_SITE_URL);
  const secret = process.env.BOOKING_ABUSE_SECRET;
  if (!secret || secret.length < 32 || !process.env.TURNSTILE_SECRET_KEY)
    throw new ContentFailure(
      "SETUP_REQUIRED",
      503,
      "Verification setup is incomplete.",
    );
  emailEnvironment();
  return { env, secret };
}
function reply(data: unknown, status = 200) {
  const response = Response.json({ data }, { status });
  privateHeaders(response.headers);
  return response;
}
function failure(error: unknown) {
  if (
    !(error instanceof z.ZodError) &&
    !(error instanceof ContentFailure) &&
    !(error instanceof AuthFailure)
  )
    error = databaseFailure();
  const response = contentError(
    error instanceof z.ZodError
      ? new ContentFailure(
          "VALIDATION_ERROR",
          400,
          "Check your email address and six-digit code.",
        )
      : error,
  );
  privateHeaders(response.headers);
  if (response.status === 429) response.headers.set("Retry-After", "60");
  return response;
}
function databaseFailure() {
  return new ContentFailure(
    "EMAIL_UNAVAILABLE",
    503,
    "Email verification is unavailable. Please try later.",
  );
}
export async function requestEmailCode(request: NextRequest) {
  try {
    const { env, secret } = settings(request);
    const input = requestSchema.parse(await readJsonBody(request));
    const id = crypto.randomUUID(),
      code = newCode();
    await verifyTurnstile(
      input.turnstile_token,
      process.env.TURNSTILE_SECRET_KEY!,
      env.NEXT_PUBLIC_SITE_URL,
      id,
    );
    const client = createServiceClient();
    const result = await client.rpc("request_booking_email", {
      p_id: id,
      p_email_hash: await abuseKey(`otp-email:${input.email}`, secret),
      p_code_hash: await abuseKey(`otp-code:${id}:${code}`, secret),
      p_challenge_hash: await hashProof(input.turnstile_token),
    });
    if (result.error) throw databaseFailure();
    if (result.data !== true)
      throw new ContentFailure(
        "RATE_LIMITED",
        429,
        "Please wait before requesting another code. The sending limit may have been reached.",
      );
    try {
      await sendBookingCode(input.email, code);
    } catch (error) {
      // Failure invalidation is best effort; the ten-minute deadline always applies.
      await client.rpc("invalidate_booking_email", { p_id: id }).then(
        () => undefined,
        () => undefined,
      );
      throw error;
    }
    return reply({ id, expires_in: 600, resend_after: 60 }, 202);
  } catch (error) {
    return failure(error);
  }
}
export async function verifyEmailCode(request: NextRequest) {
  try {
    const { secret } = settings(request);
    const input = verifySchema.parse(await readJsonBody(request));
    const proof = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("");
    const { data, error } = await createServiceClient().rpc(
      "verify_booking_email",
      {
        p_id: input.id,
        p_email_hash: await abuseKey(`otp-email:${input.email}`, secret),
        p_code_hash: await abuseKey(
          `otp-code:${input.id}:${input.code}`,
          secret,
        ),
        p_proof_hash: await hashProof(proof),
      },
    );
    if (error) throw databaseFailure();
    if (data !== true)
      throw new ContentFailure(
        "INVALID_EMAIL_CODE",
        400,
        "The code is invalid or expired. After five attempts, request a new code.",
      );
    return reply({ proof });
  } catch (error) {
    return failure(error);
  }
}
