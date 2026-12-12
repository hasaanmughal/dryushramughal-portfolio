import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import type { CookieMethodsServer } from "@supabase/ssr";

const mock = vi.hoisted(() => ({
  cookies: undefined as CookieMethodsServer | undefined,
  getUser: vi.fn(),
  signInWithPassword: vi.fn(),
  verifyOtp: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
  maybeSingle: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
}));
vi.mock("@supabase/ssr", () => ({
  createServerClient: (...args: unknown[]) => {
    mock.createClient(...args);
    mock.cookies = (args[2] as { cookies: CookieMethodsServer }).cookies;
    const query = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: mock.maybeSingle,
    };
    return {
      auth: {
        getUser: mock.getUser,
        signInWithPassword: mock.signInWithPassword,
        verifyOtp: mock.verifyOtp,
        updateUser: mock.updateUser,
        signOut: mock.signOut,
      },
      from: (name: string) => {
        mock.from(name);
        return query;
      },
    };
  },
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ getAll: () => [] }),
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
import { handleAuth } from "../../src/features/auth/handlers";
import { proxy } from "../../src/proxy";
import { staffForPage } from "../../src/features/auth/server";

const id = "00000000-0000-4000-8000-000000000100";
const origin = "https://site.example";
function request(
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
) {
  return new NextRequest(origin + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { origin, "content-type": "application/json", ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}
async function setSession(value = "synthetic-session-secret") {
  await mock.cookies?.setAll?.(
    [{ name: "doctor-staff-session", value, options: { path: "/" } }],
    { "Cache-Control": "private, no-store", Expires: "0", Pragma: "no-cache" },
  );
}
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://synthetic.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "synthetic-public-key");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin);
  mock.getUser.mockResolvedValue({ data: { user: { id } }, error: null });
  mock.maybeSingle.mockResolvedValue({
    data: { id, role: "doctor", active: true },
    error: null,
  });
  mock.signInWithPassword.mockImplementation(async () => {
    await setSession();
    return { error: null };
  });
  mock.verifyOtp.mockImplementation(async () => {
    await setSession();
    return { error: null };
  });
  mock.updateUser.mockResolvedValue({ error: null });
  mock.signOut.mockImplementation(async () => {
    await setSession("");
    return { error: null };
  });
});
afterEach(() => vi.unstubAllEnvs());

describe("actual auth HTTP adapters with synthetic provider", () => {
  it("rejects the old 64-character fixture before invite verification", async () => {
    const response = await handleAuth(
      request("/api/v1/auth/accept-invite", {
        tokenHash: "a".repeat(64),
        password: "synthetic-password",
      }),
      "invite",
    );
    expect(response.status).toBe(400);
    expect(mock.verifyOtp).not.toHaveBeenCalled();
  });
  it("protects Server Component pages independently of Proxy", async () => {
    expect((await staffForPage()).role).toBe("doctor");
    mock.maybeSingle.mockResolvedValue({
      data: { id, role: "receptionist", active: true },
      error: null,
    });
    await expect(staffForPage(["doctor"])).rejects.toThrow(
      "redirect:/admin/access-denied",
    );
    mock.getUser.mockResolvedValue({
      data: { user: null },
      error: { name: "AuthSessionMissingError", status: 400 },
    });
    await expect(staffForPage()).rejects.toThrow("redirect:/admin/login");
    mock.getUser.mockResolvedValue({
      data: { user: null },
      error: { status: 503 },
    });
    await expect(staffForPage()).rejects.toThrow(
      "redirect:/admin/login?unavailable=1",
    );
  });
  it("logs in using only public credentials with secure server-only cookies", async () => {
    const response = await handleAuth(
      request("/api/v1/auth/login", {
        email: "synthetic@example.com",
        password: "synthetic-password",
      }),
      "login",
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: { id, role: "doctor", active: true },
    });
    const cookie = response.headers.get("set-cookie")!;
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=lax");
    expect(cookie).toContain("Max-Age=28800");
    expect(cookie).not.toContain("Domain=");
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(mock.createClient.mock.calls[0][1]).toBe("synthetic-public-key");
    expect(mock.from).toHaveBeenCalledWith("staff_profiles");
  });
  it("rejects cross-site login/logout/invite before any provider call", async () => {
    for (const action of ["login", "logout", "invite"] as const) {
      const response = await handleAuth(
        request(
          "/api/v1/auth/" + action,
          {},
          { origin: "https://evil.example" },
        ),
        action,
      );
      expect(response.status).toBe(403);
    }
    expect(mock.createClient).not.toHaveBeenCalled();
  });
  it("returns 401 for absent/expired session and 403 for inactive staff", async () => {
    mock.getUser.mockResolvedValue({
      data: { user: null },
      error: { name: "AuthSessionMissingError", status: 400 },
    });
    expect(
      (await handleAuth(request("/api/v1/admin/session"), "session")).status,
    ).toBe(401);
    mock.getUser.mockResolvedValue({ data: { user: { id } }, error: null });
    mock.maybeSingle.mockResolvedValue({
      data: { id, role: "doctor", active: false },
      error: null,
    });
    expect(
      (await handleAuth(request("/api/v1/admin/session"), "session")).status,
    ).toBe(403);
  });
  it("returns receptionist role without elevating privileges", async () => {
    mock.maybeSingle.mockResolvedValue({
      data: { id, role: "receptionist", active: true },
      error: null,
    });
    const response = await handleAuth(
      request("/api/v1/admin/session"),
      "session",
    );
    expect((await response.json()).data.role).toBe("receptionist");
  });
  it("clears denied login cookies even if provider logout fails", async () => {
    mock.maybeSingle.mockResolvedValue({ data: null, error: null });
    mock.signOut.mockRejectedValue(new Error("synthetic-private-error"));
    const response = await handleAuth(
      request("/api/v1/auth/login", {
        email: "synthetic@example.com",
        password: "synthetic-password",
      }),
      "login",
    );
    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(response.headers.get("set-cookie")).not.toContain(
      "synthetic-session-secret",
    );
  });
  it("logs out only the current session and clears chunked cookies", async () => {
    const response = await handleAuth(
      request(
        "/api/v1/auth/logout",
        {},
        {
          cookie:
            "doctor-staff-session.0=synthetic-a; doctor-staff-session.1=synthetic-b",
        },
      ),
      "logout",
    );
    expect(response.status).toBe(200);
    expect(mock.signOut).toHaveBeenCalledWith({ scope: "local" });
    // Real SDK clears all chunks; also test explicit local cleanup on failure below.
    mock.signOut.mockRejectedValue(new Error("offline"));
    const failed = await handleAuth(
      request(
        "/api/v1/auth/logout",
        {},
        {
          cookie:
            "doctor-staff-session.0=synthetic-a; doctor-staff-session.1=synthetic-b",
        },
      ),
      "logout",
    );
    expect(failed.status).toBe(503);
    expect(failed.headers.get("set-cookie")).toContain(
      "doctor-staff-session.0=",
    );
    expect(failed.headers.get("set-cookie")).toContain(
      "doctor-staff-session.1=",
    );
    expect(failed.headers.get("set-cookie")).not.toContain("synthetic-a");
  });
  it("accepts an invite through provider verification, staff lookup and password update", async () => {
    const response = await handleAuth(
      request("/api/v1/auth/accept-invite", {
        tokenHash: "a".repeat(56),
        password: "synthetic-password",
      }),
      "invite",
    );
    expect(response.status).toBe(200);
    expect(mock.verifyOtp).toHaveBeenCalledWith({
      type: "invite",
      token_hash: "a".repeat(56),
    });
    expect(mock.updateUser).toHaveBeenCalledWith({
      password: "synthetic-password",
    });
    expect(JSON.stringify(await response.json())).not.toContain("token");
  });
  it("hides provider details and preserves rate-limit status", async () => {
    mock.signInWithPassword.mockResolvedValue({
      error: { status: 429, message: "synthetic-email-and-secret" },
    });
    const response = await handleAuth(
      request("/api/v1/auth/login", {
        email: "synthetic@example.com",
        password: "synthetic-password",
      }),
      "login",
    );
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("60");
    expect(await response.text()).not.toContain("synthetic-email-and-secret");
  });
  it("fails closed for provider or profile-store outages", async () => {
    mock.getUser.mockResolvedValue({
      data: { user: null },
      error: { status: 503 },
    });
    expect(
      (await handleAuth(request("/api/v1/admin/session"), "session")).status,
    ).toBe(503);
    mock.getUser.mockResolvedValue({ data: { user: { id } }, error: null });
    mock.maybeSingle.mockResolvedValue({
      data: null,
      error: { message: "private-db-error" },
    });
    const response = await handleAuth(
      request("/api/v1/admin/session"),
      "session",
    );
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("private-db-error");
  });
  it("isolates client instances and session cookies between requests", async () => {
    const first = await handleAuth(
      request("/api/v1/auth/login", {
        email: "synthetic@example.com",
        password: "synthetic-password",
      }),
      "login",
    );
    const second = await handleAuth(
      request("/api/v1/admin/session"),
      "session",
    );
    expect(first.headers.get("set-cookie")).toContain(
      "synthetic-session-secret",
    );
    expect(second.headers.get("set-cookie")).toBeNull();
    expect(mock.createClient).toHaveBeenCalledTimes(2);
  });
  it("refreshes cookies before rendering and forwards them to Server Components", async () => {
    mock.getUser.mockImplementation(async () => {
      await setSession("synthetic-refreshed");
      return { data: { user: { id } }, error: null };
    });
    const response = await proxy(
      request("/admin", undefined, {
        cookie: "doctor-staff-session=synthetic-old",
      }),
    );
    expect(response.headers.get("set-cookie")).toContain("synthetic-refreshed");
    expect(response.headers.get("x-middleware-request-cookie")).toContain(
      "synthetic-refreshed",
    );
    expect(response.headers.get("cache-control")).toContain("no-store");
  });
});
