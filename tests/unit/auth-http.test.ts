import { describe, expect, it } from "vitest";
import {
  assertSameOrigin,
  authError,
  readAuthJson,
} from "../../src/lib/security/auth-http";
import { AuthFailure } from "../../src/features/auth/model";

describe("auth request boundaries", () => {
  it("accepts only the configured exact origin, ignoring spoofed Host", () => {
    const request = (origin?: string, fetchSite?: string) =>
      new Request("https://spoofed.example/login", {
        headers: {
          ...(origin ? { origin } : {}),
          ...(fetchSite ? { "sec-fetch-site": fetchSite } : {}),
        },
      });
    expect(() =>
      assertSameOrigin(
        request("https://site.example", "same-origin"),
        "https://site.example",
      ),
    ).not.toThrow();
    for (const candidate of [
      request(),
      request("null"),
      request("https://evil.example"),
      request("https://site.example", "cross-site"),
      request("https://site.example:8443"),
    ]) {
      expect(() => assertSameOrigin(candidate, "https://site.example")).toThrow(
        AuthFailure,
      );
    }
  });
  it("accepts JSON and rejects malformed/non-JSON bodies", async () => {
    const request = (body: string, type = "application/json") =>
      new Request("https://site.example", {
        method: "POST",
        headers: { "content-type": type },
        body,
      });
    expect(
      await readAuthJson(request('{"email":"synthetic@example.com"}')),
    ).toEqual({ email: "synthetic@example.com" });
    await expect(readAuthJson(request("{invalid"))).rejects.toMatchObject({
      status: 400,
    });
    await expect(
      readAuthJson(request("email=x", "application/x-www-form-urlencoded")),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      readAuthJson(request('"' + "x".repeat(8192) + '"')),
    ).rejects.toMatchObject({ status: 400 });
  });
  it("bounds streamed bodies with no Content-Length", async () => {
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(4096));
        controller.enqueue(new Uint8Array(4097));
        controller.close();
      },
    });
    const request = new Request("https://site.example", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: stream,
      duplex: "half",
    } as RequestInit);
    await expect(readAuthJson(request)).rejects.toMatchObject({ status: 400 });
  });
  it("never exposes provider errors and disables shared caching", async () => {
    const response = authError(new Error("synthetic-secret-and-private-email"));
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("synthetic-secret");
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
    expect(
      authError(new AuthFailure("RATE_LIMITED", 429, "Try later")).headers.get(
        "retry-after",
      ),
    ).toBe("60");
  });
});
