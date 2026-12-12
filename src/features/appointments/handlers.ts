import "server-only";
import { z } from "zod";
import type { NextRequest } from "next/server";
import { createRequestSession } from "../auth/request-session";
import { requireStaff } from "../auth/model";
import { ContentFailure } from "../content/model";
import { contentError } from "../content/handlers";
import { createPublicClient } from "../../lib/supabase/public";
import { createServiceClient } from "../../lib/supabase/service";
import {
  assertSameOrigin,
  readJsonBody,
  privateHeaders,
} from "../../lib/security/auth-http";
import { verifyTurnstile, abuseKey } from "../../lib/security/turnstile";
import { parseAuthEnvironment } from "../../lib/validation/environment";
import { hashProof } from "./email-verification";
import { emailEnvironment } from "../../lib/notifications/brevo";
import {
  bookingSchema,
  guestBooking,
  slotQuery,
  slotResult,
  bookingReceipt,
  appointmentStatus,
  statusChange,
  rescheduleSchema,
  ruleSchema,
  exceptionSchema,
} from "./schemas";

export function schedulingEnabled() {
  return process.env.APPOINTMENTS_ENABLED === "true";
}
function enabled() {
  if (!schedulingEnabled())
    throw new ContentFailure(
      "BOOKING_DISABLED",
      503,
      "Appointment requests are not enabled yet.",
    );
}
function databaseError(error: { code?: string; message?: string }): never {
  if (error.message === "EMAIL_VERIFICATION_REQUIRED")
    throw new ContentFailure(
      "EMAIL_VERIFICATION_REQUIRED",
      400,
      "Verify your email again before submitting this request.",
    );
  if (error.message === "BOOKING_DISABLED")
    throw new ContentFailure(
      "BOOKING_DISABLED",
      503,
      "Appointment writes are disabled pending owner approval.",
    );
  if (error.message === "VERIFICATION_FAILED")
    throw new ContentFailure(
      "VERIFICATION_FAILED",
      400,
      "Complete a fresh security check before trying again.",
    );
  if (error.code === "42501")
    throw new ContentFailure(
      "FORBIDDEN",
      403,
      "You cannot perform this scheduling action.",
    );
  if (error.message === "NOT_FOUND")
    throw new ContentFailure("NOT_FOUND", 404, "Appointment not found.");
  if (error.message === "IDEMPOTENCY_CONFLICT")
    throw new ContentFailure(
      "IDEMPOTENCY_CONFLICT",
      409,
      "This submission key was already used for different details.",
    );
  if (error.message === "STALE_REVISION")
    throw new ContentFailure(
      "CONFLICT",
      409,
      "This appointment changed. Reload before trying again.",
    );
  if (error.message === "SLOT_UNAVAILABLE" || error.code === "23P01")
    throw new ContentFailure(
      "SLOT_UNAVAILABLE",
      409,
      "This time is no longer available. Choose another slot.",
    );
  if (["22023", "22007", "22P02", "23514"].includes(error.code ?? ""))
    throw new ContentFailure(
      "VALIDATION_ERROR",
      400,
      "Check the scheduling fields or status transition.",
    );
  if (error.code === "23505" || error.code === "23503")
    throw new ContentFailure(
      "CONFLICT",
      409,
      "This change conflicts with an existing record.",
    );
  throw new ContentFailure(
    "SERVICE_UNAVAILABLE",
    503,
    "Scheduling is temporarily unavailable. Check database setup and try again.",
  );
}
function failure(error: unknown) {
  const response = contentError(
    error instanceof z.ZodError
      ? new ContentFailure(
          "VALIDATION_ERROR",
          400,
          "Check the appointment or availability fields.",
        )
      : error,
  );
  privateHeaders(response.headers);
  if (response.status === 429) response.headers.set("Retry-After", "900");
  return response;
}
function response(data: unknown, status = 200) {
  const result = Response.json({ data }, { status });
  privateHeaders(result.headers);
  return result;
}

export async function availability(request: NextRequest, staff = false) {
  let session: ReturnType<typeof createRequestSession> | undefined;
  try {
    if (staff) {
      session = createRequestSession(request);
      await requireStaff(session.gateway);
    }
    const query = slotQuery.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    const { data, error } = await (session?.client ?? createPublicClient()).rpc(
      "available_slots",
      {
        p_clinic: query.clinicId,
        p_service: query.serviceId,
        p_date: query.date,
      },
    );
    if (error) databaseError(error);
    const result = response(slotResult.parse(data));
    return session ? session.finish(result) : result;
  } catch (error) {
    const result = failure(error);
    return session ? session.finish(result) : result;
  }
}
export async function guestAppointment(request: NextRequest) {
  try {
    enabled();
    const env = parseAuthEnvironment(process.env);
    assertSameOrigin(request, env.NEXT_PUBLIC_SITE_URL);
    emailEnvironment();
    const input = guestBooking.parse(await readJsonBody(request));
    const id = z.uuid().parse(request.headers.get("Idempotency-Key"));
    if (
      !process.env.TURNSTILE_SECRET_KEY ||
      !process.env.BOOKING_ABUSE_SECRET ||
      process.env.BOOKING_ABUSE_SECRET.length < 32
    )
      throw new ContentFailure(
        "SETUP_REQUIRED",
        503,
        "Booking security setup is incomplete.",
      );
    await verifyTurnstile(
      input.turnstile_token,
      process.env.TURNSTILE_SECRET_KEY,
      env.NEXT_PUBLIC_SITE_URL,
      id,
    );
    // Count verified attempts, so invalid challenges cannot trivially exhaust the shared bucket.
    // A persistent global cap also covers direct-origin paths without trusting forwarded IP headers.
    const client = createServiceClient();
    const limit = await client.rpc("consume_booking_limit", {
      p_key: await abuseKey(
        "global-guest-booking",
        process.env.BOOKING_ABUSE_SECRET,
      ),
    });
    if (limit.error) databaseError(limit.error);
    if (limit.data !== true)
      throw new ContentFailure(
        "RATE_LIMITED",
        429,
        "Too many attempts. Please wait 15 minutes before trying again.",
      );
    const {
      turnstile_token: _token,
      email_verification_proof: proof,
      ...contact
    } = input;
    void _token;
    const challengeHash = Array.from(
      new Uint8Array(
        await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(input.turnstile_token),
        ),
      ),
    )
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("");
    const { data, error } = await client.rpc("book_appointment", {
      p_input: {
        ...contact,
        idempotency_key: id,
        walk_in: false,
        challenge_hash: challengeHash,
        verification_email_hash: await abuseKey(
          `otp-email:${input.contact_email}`,
          process.env.BOOKING_ABUSE_SECRET,
        ),
        email_proof_hash: await hashProof(proof),
      },
    });
    if (error) databaseError(error);
    return response(bookingReceipt.parse(data), 201);
  } catch (error) {
    return failure(error);
  }
}
export async function staffAppointments(
  request: NextRequest,
  idInput?: string,
  action?: "reschedule" | "events",
) {
  let session: ReturnType<typeof createRequestSession> | undefined;
  try {
    session = createRequestSession(request);
    await requireStaff(session.gateway);
    if (request.method !== "GET") {
      enabled();
      assertSameOrigin(
        request,
        parseAuthEnvironment(process.env).NEXT_PUBLIC_SITE_URL,
      );
    }
    const client = session.client;
    if (request.method === "GET") {
      const expired = await client.rpc("expire_appointment_requests");
      if (expired.error) databaseError(expired.error);
    }
    const id = idInput ? z.uuid().parse(idInput) : undefined;
    let result: Response;
    if (request.method === "GET" && action === "events" && id) {
      const { data, error } = await client
        .from("appointment_events")
        .select(
          "id,event_type,from_status,to_status,previous_start,previous_end,created_at",
        )
        .eq("appointment_id", id)
        .order("created_at")
        .limit(100);
      if (error) databaseError(error);
      result = response({ items: data });
    } else if (request.method === "GET") {
      const params = new URL(request.url).searchParams;
      const page = z.coerce
        .number()
        .int()
        .min(0)
        .max(10000)
        .parse(params.get("page") ?? 0);
      const date = params.get("date"),
        status = params.get("status"),
        clinic = params.get("clinicId");
      let query = client
        .from("appointments")
        .select(
          "id,clinic_id,service_id,clinic_timezone,starts_at,ends_at,contact_name,contact_phone,contact_email,status,reference,updated_at,created_at",
        )
        .order("starts_at")
        .order("id");
      if (id) query = query.eq("id", id);
      if (date) {
        z.iso.date().parse(date);
        const timezone = z
          .string()
          .min(1)
          .max(100)
          .parse(params.get("timezone") ?? "Asia/Karachi");
        const window = await client.rpc("appointment_day", {
          p_date: date,
          p_timezone: timezone,
        });
        if (window.error) databaseError(window.error);
        const bounds = z
          .object({
            start: z.iso.datetime({ offset: true }),
            end: z.iso.datetime({ offset: true }),
          })
          .parse(window.data);
        query = query
          .gte("starts_at", bounds.start)
          .lt("starts_at", bounds.end);
      }
      if (status) query = query.eq("status", appointmentStatus.parse(status));
      if (clinic) query = query.eq("clinic_id", z.uuid().parse(clinic));
      const { data, error } = await query.range(page * 25, page * 25 + 25);
      if (error) databaseError(error);
      result = response({
        items: (data ?? []).slice(0, 25),
        hasMore: (data?.length ?? 0) > 25,
      });
    } else if (request.method === "POST" && !id) {
      const input = bookingSchema.parse(await readJsonBody(request));
      const key = z.uuid().parse(request.headers.get("Idempotency-Key"));
      const { data, error } = await client.rpc("book_appointment", {
        p_input: { ...input, idempotency_key: key, walk_in: true },
      });
      if (error) databaseError(error);
      result = response(bookingReceipt.parse(data), 201);
    } else if (request.method === "PATCH" && id) {
      const input = statusChange.parse(await readJsonBody(request));
      const { data, error } = await client.rpc("change_appointment", {
        p_id: id,
        p_status: input.status,
        p_revision: input.expected_updated_at,
      });
      if (error) databaseError(error);
      result = response(data);
    } else if (request.method === "POST" && id && action === "reschedule") {
      const input = rescheduleSchema.parse(await readJsonBody(request));
      const { data, error } = await client.rpc("reschedule_appointment", {
        p_id: id,
        p_clinic: input.clinic_id,
        p_service: input.service_id,
        p_start: input.starts_at,
        p_revision: input.expected_updated_at,
      });
      if (error) databaseError(error);
      result = response(data);
    } else
      throw new ContentFailure(
        "METHOD_NOT_ALLOWED",
        405,
        "Method not allowed.",
      );
    return session.finish(result);
  } catch (error) {
    const result = failure(error);
    return session ? session.finish(result) : result;
  }
}
export async function availabilityAdmin(
  request: NextRequest,
  kind: "rules" | "exceptions",
  idInput?: string,
) {
  let session: ReturnType<typeof createRequestSession> | undefined;
  try {
    session = createRequestSession(request);
    await requireStaff(
      session.gateway,
      request.method === "GET" ? undefined : ["doctor"],
    );
    if (request.method !== "GET")
      assertSameOrigin(
        request,
        parseAuthEnvironment(process.env).NEXT_PUBLIC_SITE_URL,
      );
    const table =
      kind === "rules" ? "availability_rules" : "availability_exceptions";
    const id = idInput ? z.uuid().parse(idInput) : undefined;
    const client = session.client;
    let data: unknown;
    if (request.method === "GET") {
      const page = z.coerce
        .number()
        .int()
        .min(0)
        .max(10000)
        .parse(new URL(request.url).searchParams.get("page") ?? 0);
      const result = await client
        .from(table)
        .select("*")
        .order("created_at", { ascending: false })
        .order("id")
        .range(page * 25, page * 25 + 25);
      if (result.error) databaseError(result.error);
      data = {
        items: (result.data ?? []).slice(0, 25),
        hasMore: (result.data?.length ?? 0) > 25,
      };
    } else {
      const body = await readJsonBody(request);
      const revision = z.object({
        expected_updated_at: z.iso.datetime({ offset: true }),
      });
      if (request.method === "DELETE" && id) {
        const expected = revision.strict().parse(body);
        const result = await client
          .from(table)
          .delete()
          .eq("id", id)
          .eq("updated_at", expected.expected_updated_at)
          .select("id");
        if (result.error) databaseError(result.error);
        if (!result.data?.length)
          throw new ContentFailure(
            "CONFLICT",
            409,
            "Availability changed. Reload and try again.",
          );
        data = { deleted: true };
      } else {
        const envelope = id
          ? z
              .object({
                content: z.unknown(),
                expected_updated_at: z.iso.datetime({ offset: true }),
              })
              .strict()
              .parse(body)
          : null;
        const value = (kind === "rules" ? ruleSchema : exceptionSchema).parse(
          envelope ? envelope.content : body,
        );
        const write =
          kind === "rules"
            ? id
              ? client
                  .from("availability_rules")
                  .update(ruleSchema.parse(value))
                  .eq("id", id)
                  .eq("updated_at", envelope!.expected_updated_at)
              : client
                  .from("availability_rules")
                  .insert(ruleSchema.parse(value))
            : id
              ? client
                  .from("availability_exceptions")
                  .update(exceptionSchema.parse(value))
                  .eq("id", id)
                  .eq("updated_at", envelope!.expected_updated_at)
              : client
                  .from("availability_exceptions")
                  .insert(exceptionSchema.parse(value));
        const result = await write.select("*").maybeSingle();
        if (result.error) databaseError(result.error);
        if (!result.data)
          throw new ContentFailure(
            "CONFLICT",
            409,
            "Availability changed. Reload and try again.",
          );
        data = result.data;
      }
    }
    return session.finish(
      response(data, request.method === "POST" ? 201 : 200),
    );
  } catch (error) {
    const result = failure(error);
    return session ? session.finish(result) : result;
  }
}
