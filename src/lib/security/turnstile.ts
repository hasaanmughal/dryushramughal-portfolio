import "server-only";
import { z } from "zod";
import { ContentFailure } from "../../features/content/model";
export async function verifyTurnstile(
  token: string,
  key: string,
  origin: string,
  id: string,
) {
  let response;
  try {
    response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: key,
          response: token,
          idempotency_key: id,
        }),
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      },
    );
  } catch {
    throw new ContentFailure(
      "SERVICE_UNAVAILABLE",
      503,
      "Verification is temporarily unavailable. Try again.",
    );
  }
  if (!response.ok)
    throw new ContentFailure(
      "SERVICE_UNAVAILABLE",
      503,
      "Verification is temporarily unavailable.",
    );
  const result = z
    .object({
      success: z.boolean(),
      hostname: z.string().optional(),
      action: z.string().optional(),
    })
    .safeParse(await response.json());
  if (
    !result.success ||
    !result.data.success ||
    result.data.hostname !== new URL(origin).hostname ||
    result.data.action !== "appointment"
  )
    throw new ContentFailure(
      "VERIFICATION_FAILED",
      400,
      "Complete the security check again.",
    );
}
export async function abuseKey(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return Array.from(
    new Uint8Array(
      await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)),
    ),
  )
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
}
