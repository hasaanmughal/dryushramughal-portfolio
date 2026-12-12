import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ find: vi.fn(), client: {} }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
vi.mock("../../src/lib/supabase/public", () => ({
  createPublicClient: vi.fn(() => state.client),
}));
vi.mock("../../src/features/content/repository", () => ({
  contentRepository: vi.fn(() => ({ find: state.find })),
}));
import { publicDetail } from "../../src/features/content/public-detail";
import { createPublicClient } from "../../src/lib/supabase/public";
const id = "00000000-0000-4000-8000-000000000001";
describe("anonymous public detail boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  });
  afterEach(() => vi.unstubAllEnvs());
  it("rejects invalid IDs before any provider request", async () => {
    await expect(publicDetail("publications", "invalid")).rejects.toThrow(
      "NOT_FOUND",
    );
    expect(createPublicClient).not.toHaveBeenCalled();
  });
  it("treats hidden or missing rows as not found", async () => {
    state.find.mockResolvedValue(null);
    await expect(publicDetail("publications", id)).rejects.toThrow("NOT_FOUND");
  });
  it("returns only the anonymous repository result", async () => {
    const row = { id, title: "Synthetic published reference" };
    state.find.mockResolvedValue(row);
    expect(await publicDetail("publications", id)).toEqual({
      row,
      unavailable: false,
    });
    expect(state.find).toHaveBeenCalledWith("publications", id);
    expect(createPublicClient).toHaveBeenCalledOnce();
  });
  it("maps provider failure to a safe unavailable state", async () => {
    state.find.mockRejectedValue(new Error("private provider payload"));
    expect(await publicDetail("services", id)).toEqual({
      row: null,
      unavailable: true,
    });
  });
});
