import { describe, expect, it } from "vitest";
import { parseServerEnvironment } from "../../src/lib/validation/environment";

const fixture = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "synthetic-public-key",
  SUPABASE_SERVICE_ROLE_KEY: "synthetic-secret",
  NEXT_PUBLIC_SITE_URL: "https://example.workers.dev",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "synthetic-site-key",
  TURNSTILE_SECRET_KEY: "synthetic-turnstile-key",
};
describe("environment validation", () => {
  it("disables optional email by default", () => {
    expect(parseServerEnvironment(fixture).EMAIL_ENABLED).toBe("false");
  });
  it("rejects missing configuration without leaking values", () => {
    expect(() =>
      parseServerEnvironment({
        ...fixture,
        NEXT_PUBLIC_SUPABASE_URL: "secret-invalid-url",
      }),
    ).toThrow("NEXT_PUBLIC_SUPABASE_URL");
    try {
      parseServerEnvironment({
        ...fixture,
        NEXT_PUBLIC_SUPABASE_URL: "secret-invalid-url",
      });
    } catch (error) {
      expect(String(error)).not.toContain("secret-invalid-url");
    }
  });
  it("requires complete configuration", () => {
    expect(() => parseServerEnvironment({})).toThrow();
  });
  it("requires sender configuration when email is explicitly enabled", () => {
    expect(() =>
      parseServerEnvironment({ ...fixture, EMAIL_ENABLED: "true" }),
    ).toThrow("EMAIL_ENABLED");
    expect(() =>
      parseServerEnvironment({ ...fixture, EMAIL_ENABLED: "yes" }),
    ).toThrow();
    expect(
      parseServerEnvironment({
        ...fixture,
        EMAIL_ENABLED: "true",
        RESEND_API_KEY: "synthetic",
        EMAIL_FROM: "admin@example.com",
      }).EMAIL_ENABLED,
    ).toBe("true");
  });
});
