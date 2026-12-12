import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { sendBookingCode } from "../../src/lib/notifications/brevo";
beforeEach(() => {
  vi.stubEnv("EMAIL_ENABLED", "true");
  vi.stubEnv("BREVO_API_KEY", "synthetic");
  vi.stubEnv("EMAIL_FROM", "sender@example.com");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it("uses the HTTPS API with HTML and text alternatives and no booking details", async () => {
  const fetch = vi.fn().mockResolvedValue(new Response("{}", { status: 201 }));
  vi.stubGlobal("fetch", fetch);
  await sendBookingCode("synthetic@example.com", "000123");
  expect(fetch.mock.calls[0][0]).toBe("https://api.brevo.com/v3/smtp/email");
  const payload = JSON.parse(fetch.mock.calls[0][1].body);
  expect(payload.to).toEqual([{ email: "synthetic@example.com" }]);
  expect(payload.textContent).toContain("000123");
  expect(payload.htmlContent).toContain("000123");
  expect(payload.htmlContent).toContain('role="presentation"');
  expect(payload.htmlContent).toContain("does not confirm an appointment");
});
it("fails closed when disabled or provider rejects, without exposing its response", async () => {
  vi.stubEnv("EMAIL_ENABLED", "false");
  await expect(
    sendBookingCode("synthetic@example.com", "000123"),
  ).rejects.toThrow(/temporarily unavailable/);
  vi.stubEnv("EMAIL_ENABLED", "true");
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        new Response("private provider error", { status: 429 }),
      ),
  );
  await expect(
    sendBookingCode("synthetic@example.com", "000123"),
  ).rejects.toThrow(/could not be sent/);
});
