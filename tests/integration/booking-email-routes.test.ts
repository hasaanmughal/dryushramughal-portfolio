import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  turnstile: vi.fn(),
  send: vi.fn(),
}));
vi.mock("../../src/lib/supabase/service", () => ({
  createServiceClient: () => ({ rpc: mocks.rpc }),
}));
vi.mock("../../src/lib/security/turnstile", () => ({
  verifyTurnstile: mocks.turnstile,
  abuseKey: async () => "a".repeat(64),
}));
vi.mock("../../src/lib/notifications/brevo", () => ({
  emailEnvironment: () => ({}),
  sendBookingCode: mocks.send,
}));
import {
  requestEmailCode,
  verifyEmailCode,
} from "../../src/features/appointments/email-verification";
const id = "00000000-0000-4000-8000-000000000010";
const body = { email: "synthetic@example.com", turnstile_token: "synthetic" };
function request(value: object, origin = "https://site.example") {
  return new NextRequest(
    "https://site.example/api/v1/appointments/email/request",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", origin },
      body: JSON.stringify(value),
    },
  );
}
beforeEach(() => {
  vi.resetAllMocks();
  for (const [key, value] of Object.entries({
    APPOINTMENTS_ENABLED: "true",
    NEXT_PUBLIC_SITE_URL: "https://site.example",
    NEXT_PUBLIC_SUPABASE_URL: "https://synthetic.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "synthetic",
    TURNSTILE_SECRET_KEY: "synthetic",
    BOOKING_ABUSE_SECRET: "a".repeat(32),
  }))
    vi.stubEnv(key, value);
  mocks.rpc.mockResolvedValue({ data: true, error: null });
  mocks.turnstile.mockResolvedValue(undefined);
  mocks.send.mockResolvedValue(undefined);
});
afterEach(() => vi.unstubAllEnvs());
it("rejects cross-origin and malformed email before sending", async () => {
  expect(
    (await requestEmailCode(request(body, "https://evil.example"))).status,
  ).toBe(403);
  expect(
    (await requestEmailCode(request({ ...body, email: "bad" }))).status,
  ).toBe(400);
  expect(mocks.send).not.toHaveBeenCalled();
});
it("sends only after Turnstile and persistent budget, without returning the code", async () => {
  const response = await requestEmailCode(request(body));
  expect(response.status).toBe(202);
  expect(mocks.turnstile).toHaveBeenCalledOnce();
  expect(mocks.send).toHaveBeenCalledWith(
    body.email,
    expect.stringMatching(/^\d{6}$/),
  );
  const result = await response.json();
  expect(Object.keys(result.data).sort()).toEqual([
    "expires_in",
    "id",
    "resend_after",
  ]);
  mocks.rpc.mockResolvedValueOnce({ data: false, error: null });
  expect((await requestEmailCode(request(body))).status).toBe(429);
  expect(mocks.send).toHaveBeenCalledOnce();
});
it("invalidates a code after provider failure and returns a safe error", async () => {
  mocks.send.mockRejectedValue(new Error("synthetic provider details"));
  const response = await requestEmailCode(request(body));
  expect(response.status).toBe(503);
  expect(mocks.rpc.mock.calls[1][0]).toBe("invalidate_booking_email");
  expect(JSON.stringify(await response.json())).not.toContain(
    "synthetic provider details",
  );
});
it("returns a bearer proof only after a successful code check", async () => {
  const response = await verifyEmailCode(
    request({ email: body.email, id, code: "000123" }),
  );
  expect(response.status).toBe(200);
  expect((await response.json()).data.proof).toMatch(/^[0-9a-f]{64}$/);
  mocks.rpc.mockResolvedValueOnce({ data: false, error: null });
  expect(
    (await verifyEmailCode(request({ email: body.email, id, code: "000123" })))
      .status,
  ).toBe(400);
});
