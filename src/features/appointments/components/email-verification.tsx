"use client";
import { useState } from "react";
import { z } from "zod";

export type VerifiedEmail = { email: string; id: string; proof: string };
export function EmailVerification({
  token,
  onChallengeUsed,
  onVerified,
  verified,
}: {
  token: string;
  onChallengeUsed: () => void;
  onVerified: (value: VerifiedEmail | null) => void;
  verified: boolean;
}) {
  const [email, setEmail] = useState("");
  const [challenge, setChallenge] = useState<{
    id: string;
    email: string;
  } | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const statusMessage = verified
    ? "Email verified. Choose your visit and submit before the ten-minute verification deadline."
    : message;
  async function act(verify: boolean) {
    if (busy) return;
    const normalized = email.trim().toLowerCase();
    if (!z.email().max(254).safeParse(normalized).success) {
      setMessage("Enter a valid email address first.");
      return;
    }
    if (!verify && Date.now() < resendAt) {
      setMessage("Wait one minute after the last request before resending.");
      return;
    }
    if (!verify && !token) {
      setMessage("Complete the security check below before requesting a code.");
      return;
    }
    if (
      verify &&
      (!challenge || challenge.email !== normalized || !/^\d{6}$/.test(code))
    ) {
      setMessage("Enter the six-digit code sent to this email address.");
      return;
    }
    setBusy(true);
    setMessage("");
    if (!verify) onVerified(null);
    try {
      const response = await fetch(
        `/api/v1/appointments/email/${verify ? "verify" : "request"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            verify
              ? { email: normalized, id: challenge!.id, code }
              : { email: normalized, turnstile_token: token },
          ),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        setMessage(
          result.error?.message ||
            "Email verification is unavailable. Try again later.",
        );
        return;
      }
      if (verify) {
        const proof = z
          .string()
          .regex(/^[0-9a-f]{64}$/)
          .parse(result.data.proof);
        onVerified({ email: normalized, id: challenge!.id, proof });
        setCode("");
      } else {
        setChallenge({ id: z.uuid().parse(result.data.id), email: normalized });
        setResendAt(Date.now() + 60000);
        onVerified(null);
        setCode("");
        setMessage(
          "Code requested. Check your inbox and spam folder. It expires in ten minutes; only the newest code works.",
        );
      }
    } catch {
      setMessage(
        "We could not confirm verification. Try again; if a verified response was lost, request a new code after one minute.",
      );
    } finally {
      setBusy(false);
      if (!verify) onChallengeUsed();
    }
  }
  return (
    <section
      className="field-wide email-verification"
      aria-label="Email verification"
      aria-busy={busy}
    >
      <div className="email-verification-heading">
        <h3>Verify your email</h3>
        <span
          className={`email-verification-badge${verified ? " is-verified" : ""}`}
        >
          {verified ? "Verified" : "Required"}
        </span>
      </div>
      <div className="email-verification-field">
        <label htmlFor="contact-email">Email · verification required</label>
        <input
          id="contact-email"
          name="contact_email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          disabled={busy}
          onChange={(event) => {
            setEmail(event.target.value);
            setChallenge(null);
            setCode("");
            setMessage("");
            onVerified(null);
          }}
        />
      </div>
      <p className="email-verification-note">
        Email verification is required before sending a request. Requesting a
        code does not reserve a time or confirm an appointment.
      </p>
      <div className="email-verification-actions">
        <button type="button" disabled={busy} onClick={() => act(false)}>
          {busy
            ? "Please wait…"
            : challenge
              ? "Send a new code"
              : "Send verification code"}
        </button>
      </div>
      {challenge && !verified && (
        <div className="email-code-panel">
          <label htmlFor="email-code">Six-digit verification code</label>
          <div className="email-code-controls">
            <input
              id="email-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              disabled={busy}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void act(true);
                }
              }}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, ""))
              }
            />
            <button type="button" disabled={busy} onClick={() => act(true)}>
              Verify email
            </button>
          </div>
        </div>
      )}
      <p
        className={`email-verification-status${verified ? " is-verified" : ""}`}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        hidden={!statusMessage}
      >
        {statusMessage}
      </p>
    </section>
  );
}
