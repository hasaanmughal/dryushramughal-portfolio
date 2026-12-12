import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { privateHeaders } from "../../src/lib/security/auth-http";
const mock = vi.hoisted(() => ({
  getUser: vi.fn(),
  readStaff: vi.fn(),
  list: vi.fn(),
  find: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  client: {},
}));
vi.mock("../../src/features/auth/request-session", () => ({
  createRequestSession: () => ({
    client: mock.client,
    gateway: { getUser: mock.getUser, readStaff: mock.readStaff },
    finish: (response: Response) => {
      privateHeaders(response.headers);
      return response;
    },
  }),
}));
vi.mock("../../src/features/content/repository", () => ({
  contentRepository: () => ({
    list: mock.list,
    find: mock.find,
    create: mock.create,
    update: mock.update,
    remove: mock.remove,
  }),
}));
vi.mock("../../src/lib/supabase/public", () => ({
  createPublicClient: () => ({}),
}));
import {
  adminContent,
  publicContent,
} from "../../src/features/content/handlers";
import { ContentFailure } from "../../src/features/content/model";
const id = "00000000-0000-4000-8000-000000000100",
  stamp = "2026-12-12T00:00:00.123456+00:00";
function request(
  method: string,
  body?: unknown,
  origin = "https://site.example",
) {
  return new NextRequest("https://site.example/api/v1/admin/content/services", {
    method,
    headers: { origin, "content-type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://synthetic.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "synthetic");
  mock.getUser.mockResolvedValue({ id });
  mock.readStaff.mockResolvedValue({ id, role: "doctor", active: true });
  mock.list.mockResolvedValue({ items: [], hasMore: false });
  mock.create.mockResolvedValue({ id, updated_at: stamp });
  mock.update.mockResolvedValue({ id, updated_at: stamp });
  mock.remove.mockResolvedValue(undefined);
});
afterEach(() => vi.unstubAllEnvs());
describe("CMS HTTP authorization and contracts", () => {
  it("rejects missing, receptionist and inactive sessions before content access", async () => {
    mock.getUser.mockResolvedValue(null);
    expect((await adminContent(request("GET"), "services")).status).toBe(401);
    mock.getUser.mockResolvedValue({ id });
    mock.readStaff.mockResolvedValue({
      id,
      role: "receptionist",
      active: true,
    });
    expect((await adminContent(request("GET"), "services")).status).toBe(403);
    mock.readStaff.mockResolvedValue({ id, role: "doctor", active: false });
    expect((await adminContent(request("POST", {}), "services")).status).toBe(
      403,
    );
    expect(mock.list).not.toHaveBeenCalled();
    expect(mock.create).not.toHaveBeenCalled();
  });
  it("rejects cross-origin edits before writing", async () => {
    expect(
      (
        await adminContent(
          request(
            "POST",
            { name: "Synthetic", duration_minutes: 30 },
            "https://evil.example",
          ),
          "services",
        )
      ).status,
    ).toBe(403);
    expect(mock.create).not.toHaveBeenCalled();
  });
  it("validates fields without echoing submitted values", async () => {
    const response = await adminContent(
      request("POST", {
        name: "synthetic-private-value",
        duration_minutes: -1,
      }),
      "services",
    );
    expect(response.status).toBe(400);
    const text = await response.text();
    expect(text).toContain("duration_minutes");
    expect(text).not.toContain("synthetic-private-value");
    expect(mock.create).not.toHaveBeenCalled();
  });
  it("creates a validated draft and never accepts role or audit fields", async () => {
    const response = await adminContent(
      request("POST", { name: "Synthetic", duration_minutes: 30, fee_pkr: 0 }),
      "services",
    );
    expect(response.status).toBe(201);
    expect(mock.create).toHaveBeenCalledWith(
      "services",
      expect.objectContaining({ published: false, fee_pkr: 0 }),
    );
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(
      (
        await adminContent(
          request("POST", {
            name: "Synthetic",
            duration_minutes: 30,
            created_at: stamp,
          }),
          "services",
        )
      ).status,
    ).toBe(400);
  });
  it("requires exact revision timestamps for edits and propagates conflicts", async () => {
    const response = await adminContent(
      request("PUT", {
        content: { name: "Synthetic", duration_minutes: 30 },
        expected_updated_at: stamp,
      }),
      "services",
      id,
    );
    expect(response.status).toBe(200);
    expect(mock.update).toHaveBeenCalledWith(
      "services",
      id,
      expect.any(Object),
      stamp,
    );
    mock.update.mockRejectedValue(
      new ContentFailure("CONFLICT", 409, "Reload content."),
    );
    expect(
      (
        await adminContent(
          request("PUT", {
            content: { name: "Synthetic", duration_minutes: 30 },
            expected_updated_at: stamp,
          }),
          "services",
          id,
        )
      ).status,
    ).toBe(409);
    expect(
      (await adminContent(request("PUT", { content: {} }), "services", id))
        .status,
    ).toBe(400);
  });
  it("requires valid identifiers and revisions for deletion", async () => {
    expect(
      (
        await adminContent(
          request("DELETE", { expected_updated_at: stamp }),
          "services",
          id,
        )
      ).status,
    ).toBe(200);
    expect(mock.remove).toHaveBeenCalledWith("services", id, stamp);
    expect(
      (
        await adminContent(
          request("DELETE", { expected_updated_at: stamp }),
          "services",
          "invalid",
        )
      ).status,
    ).toBe(400);
    expect((await adminContent(request("GET"), "staff_profiles")).status).toBe(
      404,
    );
  });
  it("public reads select the published-only repository scope and bound paging", async () => {
    const response = await publicContent(
      new Request("https://site.example/api/v1/clinics?page=1&limit=5"),
      "clinics",
    );
    expect(response.status).toBe(200);
    expect(mock.list).toHaveBeenCalledWith("clinics", 1, 5, true);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(
      (
        await publicContent(
          new Request("https://site.example?limit=5000"),
          "clinics",
        )
      ).status,
    ).toBe(400);
    expect(
      (await publicContent(new Request("https://site.example"), "appointments"))
        .status,
    ).toBe(404);
  });
  it("keeps database errors private", async () => {
    mock.list.mockRejectedValue(new Error("synthetic-private-db-detail"));
    const response = await adminContent(request("GET"), "services");
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("synthetic-private-db-detail");
  });
});
