import { describe, expect, it } from "vitest";
import {
  parseAuthEnvironment,
  parseServerEnvironment,
} from "../../src/lib/validation/environment";

const fixture = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "synthetic-public-key",
  SUPABASE_SERVICE_ROLE_KEY: "synthetic-secret",
  NEXT_PUBLIC_SITE_URL: "https://example.workers.dev",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "synthetic-site-key",
  TURNSTILE_SECRET_KEY: "synthetic-turnstile-key",
};
describe("environment validation", () => {
  it("allows staff auth without guest-form, privileged or email credentials", () => {
    const env = {
      NEXT_PUBLIC_SUPABASE_URL: fixture.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
        fixture.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      NEXT_PUBLIC_SITE_URL: fixture.NEXT_PUBLIC_SITE_URL,
    };
    expect(parseAuthEnvironment(env)).toEqual(env);
    expect(parseServerEnvironment(env).EMAIL_ENABLED).toBe("false");
  });
  it("requires HTTPS outside local development", () => {
    expect(() =>
      parseAuthEnvironment({
        ...fixture,
        NEXT_PUBLIC_SITE_URL: "http://public.example.com",
      }),
    ).toThrow();
    expect(
      parseAuthEnvironment({
        ...fixture,
        NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:3000",
      }).NEXT_PUBLIC_SITE_URL,
    ).toBe("http://127.0.0.1:3000");
  });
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
