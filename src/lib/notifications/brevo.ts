import "server-only";
import { z } from "zod";
import { ContentFailure } from "../../features/content/model";

export function emailEnvironment() {
  const result = z
    .object({
      EMAIL_ENABLED: z.literal("true"),
      BREVO_API_KEY: z.string().min(1),
      EMAIL_FROM: z.email().max(254),
    })
    .safeParse(process.env);
  if (!result.success)
    throw new ContentFailure(
      "EMAIL_UNAVAILABLE",
      503,
      "Email verification is temporarily unavailable. Please try later.",
    );
  return result.data;
}

export async function sendBookingCode(email: string, code: string) {
  const env = emailEnvironment();
  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: { email: env.EMAIL_FROM, name: "Appointment verification" },
        replyTo: { email: env.EMAIL_FROM },
        to: [{ email }],
        subject: "Your email verification code",
        textContent: `Your verification code is ${code}. It expires in 10 minutes. Enter it only on the website where you requested it. This code verifies your email; it does not confirm an appointment. If you did not request it, ignore this email.`,
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (response.status !== 201) throw new Error("Email delivery unavailable");
    // Never log provider bodies, addresses or codes; 201 is acceptance, not delivery.
  } catch {
    throw new ContentFailure(
      "EMAIL_UNAVAILABLE",
      503,
      "The verification email could not be sent. Wait a minute before trying again.",
    );
  }
}
