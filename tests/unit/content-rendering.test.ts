import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { PublicRecord } from "../../src/features/content/public";
import { parseRecord } from "../../src/features/content/model";
it("escapes submitted HTML in public profile text", () => {
  const row = parseRecord("profile", {
    id: crypto.randomUUID(),
    display_name: "Synthetic profile",
    biography: "<script>synthetic</script><img src=x onerror=synthetic>",
    created_at: "2026-12-12T00:00:00Z",
    updated_at: "2026-12-12T00:00:00Z",
  });
  const html = renderToStaticMarkup(
    createElement(PublicRecord, { resource: "profile", row }),
  );
  expect(html).not.toContain("<script>");
  expect(html).not.toContain("<img src=x");
  expect(html).toContain("&lt;script&gt;");
});
