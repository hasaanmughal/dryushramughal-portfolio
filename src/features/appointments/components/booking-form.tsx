"use client";
import { useRef, useState, type FormEvent } from "react";
import { bookingSchema, bookingReceipt } from "../schemas";
import { SlotPicker, type Choice } from "./slot-picker";
import { TurnstileWidget } from "./turnstile-widget";
import { EmailVerification, type VerifiedEmail } from "./email-verification";
export function BookingForm({
  clinics,
  services,
  enabled,
  siteKey,
  staff = false,
}: {
  clinics: Choice[];
  services: Choice[];
  enabled: boolean;
  siteKey?: string;
  staff?: boolean;
}) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [token, setToken] = useState(""),
    [revision, setRevision] = useState(0);
  const [receipt, setReceipt] = useState<ReturnType<
    typeof bookingReceipt.parse
  > | null>(null);
  const submission = useRef({ payload: "", key: "" });
  const [receiptZone, setReceiptZone] = useState("Asia/Karachi");
  const [verifiedEmail, setVerifiedEmail] = useState<VerifiedEmail | null>(
    null,
  );
  function resetChallenge() {
    setToken("");
    setRevision((value) => value + 1);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !enabled) return;
    const form = new FormData(event.currentTarget);
    const parsed = bookingSchema.safeParse(
      Object.fromEntries(
        [
          "clinic_id",
          "service_id",
          "starts_at",
          "contact_name",
          "contact_phone",
          "contact_email",
        ].map((key) => [
          key,
          key === "contact_email"
            ? String(form.get(key) || "").trim() || null
            : form.get(key),
        ]),
      ),
    );
    if (!parsed.success) {
      setMessage(
        "Check the selected time and contact fields. Phone numbers must contain 7–32 valid phone characters.",
      );
      return;
    }
    if (!staff && !token) {
      setMessage("Complete the security check before submitting.");
      return;
    }
    if (
      !staff &&
      (!verifiedEmail ||
        parsed.data.contact_email?.toLowerCase() !== verifiedEmail.email)
    ) {
      setMessage("Verify your email address before sending this request.");
      return;
    }
    const payload = JSON.stringify(parsed.data);
    if (submission.current.payload !== payload)
      submission.current = { payload, key: crypto.randomUUID() };
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(
        staff ? "/api/v1/admin/appointments" : "/api/v1/appointments",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": submission.current.key,
          },
          body: JSON.stringify(
            staff
              ? parsed.data
              : {
                  ...parsed.data,
                  contact_email: verifiedEmail!.email,
                  turnstile_token: token,
                  email_verification_id: verifiedEmail!.id,
                  email_verification_proof: verifiedEmail!.proof,
                },
          ),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        if (result.error?.code === "EMAIL_VERIFICATION_REQUIRED")
          setVerifiedEmail(null);
        setMessage(
          result.error?.message ??
            "The request could not be saved. Please try again.",
        );
        return;
      }
      setReceiptZone(
        clinics.find((clinic) => clinic.id === parsed.data.clinic_id)
          ?.timezone || "Asia/Karachi",
      );
      setReceipt(bookingReceipt.parse(result.data));
    } catch {
      setMessage(
        "We could not confirm the result. Retry unchanged details with a fresh security check; the same submission key prevents a duplicate request.",
      );
    } finally {
      setBusy(false);
      setToken("");
      setRevision((value) => value + 1);
    }
  }
  if (receipt)
    return (
      <section className="booking-confirmation" aria-live="polite">
        <span className="eyebrow">
          {staff ? "Walk-in registered" : "Request received"}
        </span>
        <h2>
          {staff
            ? "Your walk-in is on the schedule."
            : "Your request is safely recorded."}
        </h2>
        <p>
          {staff
            ? "Status: confirmed."
            : "Status: requested. This is not a confirmed appointment; staff must review it."}
        </p>
        <p>
          Reference:{" "}
          <strong className="reference-value">{receipt.reference}</strong>
        </p>
        <p>
          {new Intl.DateTimeFormat("en-PK", {
            timeZone: receiptZone,
            dateStyle: "full",
            timeStyle: "short",
          }).format(new Date(receipt.starts_at))}
        </p>
        <p>
          Keep this reference privately. It does not provide access or
          cancellation rights. This on-screen receipt records your submission.
        </p>
        {!staff && (
          <p>
            Unconfirmed requests expire 24 hours after the first submission.
            This receipt records the original request; it is not a live status
            check. Contact the clinic if you are unsure about confirmation.
          </p>
        )}
      </section>
    );
  return (
    <form onSubmit={submit} className="booking-form">
      <fieldset disabled={busy || !enabled}>
        <legend>{staff ? "Register a walk-in" : "Choose your visit"}</legend>
        <SlotPicker clinics={clinics} services={services} staff={staff} />
        <h2>Contact details</h2>
        <p>
          Scheduling information only. Do not enter symptoms, diagnoses or
          medical histories.
        </p>
        <div className="booking-fields">
          <p>
            <label htmlFor="contact-name">Name</label>
            <input
              id="contact-name"
              name="contact_name"
              autoComplete="name"
              required
              maxLength={160}
            />
          </p>
          <p>
            <label htmlFor="contact-phone">Phone</label>
            <input
              id="contact-phone"
              name="contact_phone"
              type="tel"
              autoComplete="tel"
              required
              minLength={7}
              maxLength={32}
              pattern="[+0-9 \(\)\-]{7,32}"
            />
          </p>
          {staff ? (
            <p className="field-wide">
              <label htmlFor="contact-email">Email · optional</label>
              <input
                id="contact-email"
                name="contact_email"
                type="email"
                autoComplete="email"
                maxLength={254}
              />
            </p>
          ) : (
            <EmailVerification
              token={token}
              onChallengeUsed={resetChallenge}
              onVerified={setVerifiedEmail}
            />
          )}
        </div>
        {!staff && enabled && siteKey && (
          <TurnstileWidget
            siteKey={siteKey}
            onToken={setToken}
            revision={revision}
          />
        )}
        <button type="submit">
          {busy
            ? "Saving…"
            : staff
              ? "Register confirmed walk-in"
              : "Send appointment request"}
        </button>
      </fieldset>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
