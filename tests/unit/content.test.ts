import { describe, expect, it } from "vitest";
import {
  parseContent,
  parseRecord,
  pagination,
  resourceName,
} from "../../src/features/content/model";
import {
  imageKind,
  MAX_MEDIA_BYTES,
} from "../../src/features/content/media-model";

describe("CMS input validation", () => {
  it("defaults profile to draft and rejects identity/role injection", () => {
    expect(
      parseContent("profile", { display_name: "Synthetic profile" }).published,
    ).toBe(false);
    expect(() =>
      parseContent("profile", { display_name: "Synthetic", role: "doctor" }),
    ).toThrow();
    expect(() =>
      parseContent("profile", {
        display_name: "Synthetic",
        id: crypto.randomUUID(),
      }),
    ).toThrow();
    expect(() => parseContent("profile", { display_name: " " })).toThrow();
  });
  it("validates credentials dates, ordering and experience ranges", () => {
    expect(() =>
      parseContent("qualifications", {
        degree: "Synthetic",
        institution: "Synthetic",
        awarded_on: "2026-02-30",
      }),
    ).toThrow();
    expect(() =>
      parseContent("qualifications", {
        degree: "Synthetic",
        institution: "Synthetic",
        sort_order: -1,
      }),
    ).toThrow();
    expect(() =>
      parseContent("experiences", {
        position: "Synthetic",
        affiliation: "Synthetic",
        started_on: "2026-01-02",
        ended_on: "2026-01-01",
      }),
    ).toThrow();
    expect(
      parseContent("experiences", {
        position: "Synthetic",
        affiliation: "Synthetic",
        started_on: "2026-01-02",
      }).ended_on,
    ).toBeNull();
  });
  it("accepts whole PKR including zero and rejects invalid fees/durations", () => {
    expect(
      parseContent("services", {
        name: "Synthetic",
        duration_minutes: 30,
        fee_pkr: 0,
      }).fee_pkr,
    ).toBe(0);
    for (const fee of [-1, 1.5, 2147483648])
      expect(() =>
        parseContent("services", {
          name: "Synthetic",
          duration_minutes: 30,
          fee_pkr: fee,
        }),
      ).toThrow();
    expect(() =>
      parseContent("services", { name: "Synthetic", duration_minutes: 0 }),
    ).toThrow();
  });
  it("validates clinic timezone and safe public links", () => {
    expect(
      parseContent("clinics", { name: "Synthetic", address: "Synthetic" })
        .timezone,
    ).toBe("Asia/Karachi");
    expect(() =>
      parseContent("clinics", {
        name: "Synthetic",
        address: "Synthetic",
        timezone: "Invalid/Zone",
      }),
    ).toThrow();
    for (const url of [
      "javascript:alert(1)",
      "http://example.com",
      "https://user:password@example.com",
      "invalid",
    ])
      expect(() =>
        parseContent("publications", {
          title: "Synthetic",
          citation: "Synthetic",
          external_url: url,
        }),
      ).toThrow();
  });
  it("requires approved consent for publishing testimonials", () => {
    expect(() =>
      parseContent("testimonials", {
        display_name: "Synthetic",
        body: "Synthetic",
        published: true,
      }),
    ).toThrow();
    expect(
      parseContent("testimonials", {
        display_name: "Synthetic",
        body: "Synthetic",
        published: true,
        consent_granted: true,
        moderation_status: "approved",
      }).published,
    ).toBe(true);
  });
  it("supports article drafts and explicit scheduled publication", () => {
    expect(
      parseContent("articles", {
        slug: "synthetic-article",
        title: "Synthetic",
      }).published_at,
    ).toBeNull();
    expect(() =>
      parseContent("articles", {
        slug: "synthetic-article",
        title: "Synthetic",
        published: true,
      }),
    ).toThrow();
    expect(
      parseContent("articles", {
        slug: "synthetic-article",
        title: "Synthetic",
        published: true,
        published_at: "2030-01-01T00:00:00Z",
      }).published,
    ).toBe(true);
    expect(() =>
      parseContent("articles", { slug: "../invalid", title: "Synthetic" }),
    ).toThrow();
  });
  it("keeps HTML as plain text and bounds public resource selection", () => {
    expect(
      parseContent("profile", {
        display_name: "Synthetic",
        biography: "<script>synthetic</script>",
      }).biography,
    ).toBe("<script>synthetic</script>");
    for (const name of [
      "staff_profiles",
      "appointments",
      "__proto__",
      "constructor",
    ])
      expect(() => resourceName(name)).toThrow();
    expect(pagination(new URL("https://example.com?limit=50&page=2"))).toEqual({
      page: 2,
      limit: 50,
    });
    expect(() =>
      pagination(new URL("https://example.com?limit=10000")),
    ).toThrow();
  });
  it("validates output shape without exposing internal singleton/profile links", () => {
    const row = parseRecord("profile", {
      display_name: "Synthetic",
      id: crypto.randomUUID(),
      created_at: "2026-12-12T00:00:00+00:00",
      updated_at: "2026-12-12T00:00:00+00:00",
      singleton: true,
    });
    expect(row).not.toHaveProperty("singleton");
    expect(() =>
      parseRecord("profile", { display_name: "Synthetic", id: "invalid" }),
    ).toThrow();
  });
});

describe("public image validation", () => {
  it("accepts matching PNG signature and rejects mismatched or unsafe types", () => {
    const png = new Uint8Array(24);
    png.set([137, 80, 78, 71, 13, 10, 26, 10]);
    png.set([73, 72, 68, 82], 12);
    expect(imageKind(png, "image/png").extension).toBe("png");
    expect(() => imageKind(png, "image/jpeg")).toThrow();
    expect(() =>
      imageKind(
        new TextEncoder().encode("<svg onload='synthetic'/>"),
        "image/svg+xml",
      ),
    ).toThrow();
    expect(() =>
      imageKind(new Uint8Array(MAX_MEDIA_BYTES + 1), "image/png"),
    ).toThrow();
    expect(() => imageKind(new Uint8Array(), "image/png")).toThrow();
  });
});
