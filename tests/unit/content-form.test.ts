import { describe, expect, it } from "vitest";
import { contentFormValues } from "../../src/features/content/form-values";
import { ContentFailure } from "../../src/features/content/model";

function service(fee: string) {
  const form = new FormData();
  form.set("name", "Synthetic service");
  form.set("duration_minutes", "30");
  form.set("fee_pkr", fee);
  return form;
}
describe("CMS form conversion and immediate validation", () => {
  it("preserves zero and separates an omitted fee", () => {
    expect(contentFormValues("services", service("0")).fee_pkr).toBe(0);
    expect(contentFormValues("services", service(" ")).fee_pkr).toBeNull();
  });
  it("rejects fractional or invalid numeric input", () => {
    expect(() => contentFormValues("services", service("1.5"))).toThrow(
      ContentFailure,
    );
    const form = service("0");
    form.set("duration_minutes", "");
    expect(() => contentFormValues("services", form)).toThrow(ContentFailure);
  });
  it("reports an invalid local timestamp without throwing a RangeError", () => {
    const form = new FormData();
    form.set("title", "Synthetic article");
    form.set("slug", "synthetic-article");
    form.set("published_at", "not-a-date");
    expect(() => contentFormValues("articles", form)).toThrow(ContentFailure);
  });
  it("checks consent rules before submitting a published testimonial", () => {
    const form = new FormData();
    form.set("display_name", "Synthetic person");
    form.set("body", "Synthetic feedback");
    form.set("moderation_status", "pending");
    form.set("published", "on");
    expect(() => contentFormValues("testimonials", form)).toThrow(
      ContentFailure,
    );
  });
});
