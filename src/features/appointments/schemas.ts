import { z } from "zod";
export const appointmentStatus = z.enum([
  "requested",
  "confirmed",
  "rejected",
  "cancelled",
  "completed",
  "no_show",
]);
export const slotQuery = z
  .object({ clinicId: z.uuid(), serviceId: z.uuid(), date: z.iso.date() })
  .strict();
export const bookingSchema = z
  .object({
    clinic_id: z.uuid(),
    service_id: z.uuid(),
    starts_at: z.iso.datetime({ offset: true }),
    contact_name: z.string().trim().min(1).max(160),
    contact_phone: z
      .string()
      .trim()
      .regex(/^[+0-9 ()-]{7,32}$/),
    contact_email: z.email().max(254).nullable().default(null),
  })
  .strict();
export const guestBooking = bookingSchema
  .extend({
    contact_email: z
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
    turnstile_token: z.string().min(1).max(2048),
    email_verification_id: z.uuid(),
    email_verification_proof: z.string().regex(/^[0-9a-f]{64}$/),
  })
  .strict();
export const statusChange = z
  .object({
    status: appointmentStatus,
    expected_updated_at: z.iso.datetime({ offset: true }),
  })
  .strict();
export const rescheduleSchema = z
  .object({
    clinic_id: z.uuid(),
    service_id: z.uuid(),
    starts_at: z.iso.datetime({ offset: true }),
    expected_updated_at: z.iso.datetime({ offset: true }),
  })
  .strict();
export const slotResult = z.object({
  timezone: z.string(),
  slots: z.array(
    z.object({
      starts_at: z.iso.datetime({ offset: true }),
      ends_at: z.iso.datetime({ offset: true }),
    }),
  ),
});
export const bookingReceipt = z.object({
  reference: z.uuid(),
  status: appointmentStatus,
  starts_at: z.iso.datetime({ offset: true }),
  ends_at: z.iso.datetime({ offset: true }),
});
export const ruleSchema = z
  .object({
    clinic_id: z.uuid(),
    weekday: z.number().int().min(0).max(6),
    local_start: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/),
    local_end: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/),
    slot_minutes: z.number().int().min(5).max(480),
    active: z.boolean(),
  })
  .strict()
  .refine((v) => v.local_end > v.local_start, { path: ["local_end"] });
export const exceptionSchema = z
  .object({
    clinic_id: z.uuid(),
    local_date: z.iso.date(),
    closed: z.boolean(),
    local_start: z
      .string()
      .regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/)
      .nullable(),
    local_end: z
      .string()
      .regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/)
      .nullable(),
    slot_minutes: z.number().int().min(5).max(480).nullable(),
  })
  .strict()
  .refine(
    (v) =>
      v.closed
        ? v.local_start === null &&
          v.local_end === null &&
          v.slot_minutes === null
        : Boolean(
            v.local_start &&
            v.local_end &&
            v.slot_minutes &&
            v.local_end > v.local_start,
          ),
    { path: ["local_end"] },
  );
export type BookingInput = z.infer<typeof bookingSchema>;
