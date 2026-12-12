import { afterEach, it, expect, vi } from "vitest";
import { verifyTurnstile, abuseKey } from "../../src/lib/security/turnstile";
afterEach(() => vi.unstubAllGlobals());
it("checks verification success, hostname and appointment action", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      Response.json({
        success: true,
        hostname: "site.example",
        action: "appointment",
      }),
    ),
  );
  await expect(
    verifyTurnstile(
      "synthetic",
      "synthetic",
      "https://site.example",
      crypto.randomUUID(),
    ),
  ).resolves.toBeUndefined();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      Response.json({
        success: true,
        hostname: "other.example",
        action: "appointment",
      }),
    ),
  );
  await expect(
    verifyTurnstile(
      "synthetic",
      "synthetic",
      "https://site.example",
      crypto.randomUUID(),
    ),
  ).rejects.toMatchObject({ status: 400 });
});
it("fails closed on provider errors and creates opaque persistent bucket keys", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockRejectedValue(new Error("provider private detail")),
  );
  await expect(
    verifyTurnstile(
      "synthetic",
      "synthetic",
      "https://site.example",
      crypto.randomUUID(),
    ),
  ).rejects.toMatchObject({ status: 503 });
  expect(await abuseKey("synthetic", "a".repeat(32))).toMatch(/^[0-9a-f]{64}$/);
});
