import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
const mock = vi.hoisted(() => ({
  getUser: vi.fn(),
  readStaff: vi.fn(),
  rpc: vi.fn(),
  verify: vi.fn(),
}));
vi.mock("../../src/features/auth/request-session", () => ({
  createRequestSession: () => ({
    gateway: { getUser: mock.getUser, readStaff: mock.readStaff },
    client: { rpc: mock.rpc },
    finish: (response: Response) => response,
  }),
}));
vi.mock("../../src/lib/supabase/service", () => ({
  createServiceClient: () => ({ rpc: mock.rpc }),
}));
vi.mock("../../src/lib/supabase/public", () => ({
  createPublicClient: () => ({ rpc: mock.rpc }),
}));
vi.mock("../../src/lib/security/turnstile", () => ({
  verifyTurnstile: mock.verify,
  abuseKey: async () => "a".repeat(64),
}));
import {
  guestAppointment,
  staffAppointments,
  availabilityAdmin,
} from "../../src/features/appointments/handlers";
const id = "00000000-0000-4000-8000-000000000100";
const body = {
  clinic_id: id,
  service_id: id,
  starts_at: "2030-01-01T04:00:00Z",
  contact_name: "Synthetic",
  contact_phone: "00000000000",
  contact_email: "synthetic@example.com",
  email_verification_id: id,
  email_verification_proof: "b".repeat(64),
  turnstile_token: "synthetic-token",
};
function request(
  method: string,
  input: unknown = body,
  origin = "https://site.example",
) {
  return new NextRequest("https://site.example/api/v1/appointments", {
    method,
    headers: {
      origin,
      "Content-Type": "application/json",
      "Idempotency-Key": id,
    },
    ...(method !== "GET" ? { body: JSON.stringify(input) } : {}),
  });
}
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("APPOINTMENTS_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://synthetic.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "synthetic");
  vi.stubEnv("TURNSTILE_SECRET_KEY", "synthetic");
  vi.stubEnv("BOOKING_ABUSE_SECRET", "a".repeat(32));
  vi.stubEnv("EMAIL_ENABLED", "true");
  vi.stubEnv("BREVO_API_KEY", "synthetic");
  vi.stubEnv("EMAIL_FROM", "sender@example.com");
  mock.getUser.mockResolvedValue({ id });
  mock.readStaff.mockResolvedValue({ id, role: "doctor", active: true });
  mock.verify.mockResolvedValue(undefined);
});
afterEach(() => vi.unstubAllEnvs());
it("fails closed while disabled before verification or provider mutation", async () => {
  vi.stubEnv("APPOINTMENTS_ENABLED", "false");
  expect((await guestAppointment(request("POST"))).status).toBe(503);
  expect(mock.rpc).not.toHaveBeenCalled();
});
it("requires email proof and blocks guest submission when email is unavailable", async () => {
  const { email_verification_proof: _proof, ...withoutProof } = body;
  void _proof;
  expect((await guestAppointment(request("POST", withoutProof))).status).toBe(
    400,
  );
  vi.stubEnv("EMAIL_ENABLED", "false");
  const result = await guestAppointment(request("POST"));
  expect(result.status).toBe(503);
  expect((await result.json()).error.code).toBe("EMAIL_UNAVAILABLE");
  expect(mock.rpc).not.toHaveBeenCalled();
});
it("rejects origin and extra clinical fields before privileged operations", async () => {
  expect(
    (await guestAppointment(request("POST", body, "https://evil.example")))
      .status,
  ).toBe(403);
  expect(
    (
      await guestAppointment(
        request("POST", { ...body, symptoms: "not collected" }),
      )
    ).status,
  ).toBe(400);
  expect(mock.rpc).not.toHaveBeenCalled();
});
it("requires active staff and doctor-only availability writes", async () => {
  mock.getUser.mockResolvedValue(null);
  expect((await staffAppointments(request("GET"))).status).toBe(401);
  mock.getUser.mockResolvedValue({ id });
  mock.readStaff.mockResolvedValue({ id, role: "receptionist", active: true });
  expect((await availabilityAdmin(request("POST", {}), "rules")).status).toBe(
    403,
  );
  expect(mock.rpc).not.toHaveBeenCalled();
});
it("verifies Turnstile and returns only a minimal receipt", async () => {
  mock.rpc.mockImplementation(async (name: string) =>
    name === "consume_booking_limit"
      ? { data: true, error: null }
      : {
          data: {
            reference: id,
            status: "requested",
            starts_at: body.starts_at,
            ends_at: "2030-01-01T04:30:00Z",
          },
          error: null,
        },
  );
  const result = await guestAppointment(request("POST"));
  expect(result.status).toBe(201);
  expect(mock.verify).toHaveBeenCalledOnce();
  expect(JSON.stringify(await result.json())).not.toContain("contact_phone");
  expect(mock.rpc.mock.calls[1][1].p_input.challenge_hash).toMatch(
    /^[a-f0-9]{64}$/,
  );
});
it("bounds attempts and safely maps database conflicts", async () => {
  mock.rpc.mockResolvedValue({ data: false, error: null });
  const rate = await guestAppointment(request("POST"));
  expect(rate.status).toBe(429);
  expect(rate.headers.get("Retry-After")).toBe("900");
  expect(mock.verify).toHaveBeenCalledOnce();
  mock.rpc.mockImplementation(async (name: string) =>
    name === "consume_booking_limit"
      ? { data: true, error: null }
      : { error: { message: "SLOT_UNAVAILABLE", code: "P0001" } },
  );
  expect((await guestAppointment(request("POST"))).status).toBe(409);
});
