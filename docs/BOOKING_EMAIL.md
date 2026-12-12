# Mandatory booking email verification

Owner amendment, 2026-12-12: guest bookings require email ownership verification. Brevo replaces the originally optional Resend plan. Staff-authorized walk-ins retain optional contact email and do not need a visitor OTP. No patient account or Supabase Auth guest user is created. Unrelated Phase 5 inquiry/inbox/notification features remain out of scope.

## Free provider and sender limitations

Brevo's [Free plan](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan) includes 300 sends per day without rollover. Excess transactional messages may queue, making delayed OTPs unusable. Other messages sent by the same account share the quota. Do not enable billing, purchase credits or add a paid fallback.

The owner selected an existing Gmail mailbox as sender configuration. Brevo's [sender policy](https://help.brevo.com/hc/en-us/articles/14925263522578-Comply-with-Gmail-Yahoo-and-Microsoft-s-requirements-for-email-senders) says free-address senders are temporarily replaced with a provider-owned address, including t-sender-sib.com for transactional email. Recipients may see a rewritten From address; reply-to stays the configured mailbox. This is a temporary deliverability measure, not guaranteed permanent Gmail support. No domain purchase is introduced. Account acceptance and actual delivery must be verified before launch. If the sender/account is rejected or policy changes, block guest booking rather than silently buying services or removing verification.

The adapter uses server-only fetch to POST https://api.brevo.com/v3/smtp/email with the api-key header, per the [API contract](https://developers.brevo.com/reference/send-transac-email). No SDK, SMTP socket, OAuth integration or queue is added. A 201 response means acceptance, not delivery. The eight-second timeout and all provider errors fail closed. No automatic send retry follows a timeout because the provider may already have accepted the message.

## Flow and safeguards

1. Visitor enters email and completes Turnstile. The request-code endpoint checks origin, bounded strict JSON/Zod, configuration and the server-verified challenge.
2. Server generates a random six-digit code with rejection sampling, opaque UUID and HMAC email/code digests. Only digests enter PostgreSQL. Email and code go directly to Brevo in a fixed HTML message with a plain-text alternative, without visit times, clinic, phone or clinical data. The template uses the owner palette, inline email-safe styles, a large code block and expiry/security guidance, without external images/fonts/trackers. Only exactly six digits can be interpolated; arbitrary HTML is rejected. Code and delivery behavior are unchanged by formatting.
3. A service-role-only RPC atomically enforces the database gate, 60-second cooldown, three sends/email per 15 minutes, ten global sends per 15 minutes and 200 global sends per rolling 24 hours. Attempted sends, including failures, consume this conservative budget. Turnstile hashes are one-use across sending and booking. Resends invalidate older unconsumed codes/proofs. No IPs or browser storage are used.
4. Code verification permits five attempts, including email mismatches. False responses commit failed counters. Codes expire ten minutes after issuance. Success issues a 256-bit bearer proof in memory; only its SHA-256 digest is stored. Verification does not extend the deadline. A lost verification response requires a new code after cooldown.
5. Submission requires email, verification UUID and proof plus fresh Turnstile and the existing idempotency key. Server recomputes the HMAC binding from submitted email. SQL validates binding/proof/expiry and consumes proof with booking under the shared advisory lock. Slot conflicts roll back consumption. One proof cannot create another booking. Identical idempotent retries may reuse the consumed proof; immutable receipt/hash checks remain enforced.

Verification state is private with RLS and no direct anon/staff/service-role table grants. Only checked service-role RPCs operate it. HMAC digests/counters/consumed-key metadata are pruned on code requests after 24 hours in bounded batches; no exact-time deletion cron is claimed. Older retries may need fresh verification after cleanup, while an unchanged idempotency key still prevents duplication. Rotating BOOKING_ABUSE_SECRET invalidates outstanding email bindings/codes. Codes, proofs, addresses, provider bodies and keys are never logged.

Email disabled, missing key/sender, provider failure or quota exhaustion blocks new guest requests. Email ownership is not identity verification or appointment confirmation; staff still review requests. Mandatory email adds a dependency on provider uptime and deliverability.

## Manual setup

Restricted key permissions: Brevo's [permission documentation](https://help.brevo.com/hc/en-us/articles/40158285046930-About-API-key-permissions) offers only None, Read and All for Transactional email. Sending requires All within that resource; Read cannot send. Keep the overall key Restricted and unrelated resources None. This provider-defined resource grant also covers template/log management, so it is broader than send-only; no full-account key is needed. Account/sender-list diagnostic reads can legitimately fail for a sending-only resource key. On 2026-12-12 the replacement key stopped returning key-not-found, but an empty POST to /smtp/email still returned 403 permission_denied. The intentionally empty payload had no recipient or message and sent nothing. Owner must configure this resource permission before another delivery test; IP restrictions remain enabled.

Troubleshooting: if the UI reports a safe send failure, inspect Brevo authentication before retrying sends. On 2026-12-12 a read-only account probe returned HTTP401 with a key-not-found classification. A prefix alone does not prove a complete valid key. Owner must generate/copy a complete active API key (not its masked dashboard display or SMTP key), replace BREVO_API_KEY privately, save and restart. Do not log raw provider responses; they may contain private identifiers. Check unexpected-IP restrictions only when the classified provider response indicates them; do not disable security controls as a generic fix. No automatic billing/provider fallback or unauthenticated sending is permitted.

1. Owner creates/uses a Brevo Free account, accepts its terms themselves and completes account/transactional activation checks. No billing.
2. Settings → Senders, Domains & Dedicated IPs → Senders: add the owner mailbox and complete Brevo's verification email. Labels may vary.
3. SMTP & API → API Keys: create a server API key, not SMTP credentials. Save locally/hosting secret storage, never chat or Git:

```dotenv
BREVO_API_KEY=your_private_api_key
EMAIL_FROM=your_verified_sender_address
EMAIL_ENABLED=false
```

4. Apply only supabase/migrations/202612120006_booking_email_verification.sql once in trusted SQL Editor, then supabase/verify-booking-email.sql. Expect BOOKING_EMAIL_CHECKS_PASSED plus the current database gate value. Do not rerun 001–005. Migration 006 does not change the booking gate or send/create emails.
5. Once ready for owner-approved synthetic testing, set EMAIL_ENABLED=true, restart and test to an explicitly owner-approved recipient. Both booking gates must also be enabled for that scoped test. Confirm inbox/spam delivery, wrong code handling, verification, one receipt and staff-visible request. Restore both booking gates false after acceptance. Do not enable sending just to build.
6. Production secrets go into Cloudflare secret management later. No deployment or patient activation is authorized here.

If booking dropdowns have no clinic/service, publish appropriate content and configure availability through the doctor CMS. For the already approved synthetic acceptance only, `supabase/fixtures/booking-acceptance.sql` creates three reserved, clearly labelled test records: clinic, 30-minute service and a single replacement interval tomorrow 09:00–12:00 Asia/Karachi. Run it in trusted SQL Editor, not as a migration or general hosted seed. It preserves existing matching fixtures, rejects reserved-ID mismatches atomically and never creates an appointment. It does not change booking gates or grants. After execution refresh /book and select its returned test date; availability is date-dependent. After acceptance unpublish/deactivate the fixture clinic and unpublish the fixture service through the CMS; preserve any referenced synthetic booking/event history until an approved cleanup/retention operation. Never leave synthetic options enabled for launch. The server operator API has no direct content grants; do not broaden access to bypass that boundary.

Patient use still needs privacy/provider/data-transfer/retention and encrypted backup/restore review. Brevo receives recipient email and verification content and may retain transactional logs under its policy; verify log retention and suitability before real use. No contact-list subscription/campaign enrollment is added. Local tests do not imply account provisioning, live delivery, hosted migration 006 or end-to-end booking success.
