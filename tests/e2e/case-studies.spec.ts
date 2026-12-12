import { expect, test } from "@playwright/test";

test("approved image galleries open, navigate and close without descriptions", async ({
  page,
}) => {
  await page.goto("/case-studies");
  await expect(
    page
      .getByRole("navigation", { name: "Case study galleries" })
      .getByRole("link"),
  ).toHaveCount(4);
  await expect(
    page.getByRole("button", { name: /^View .+, photo \d+$/ }),
  ).toHaveCount(27);
  await expect(
    page.getByText("Description pending.", { exact: true }),
  ).toHaveCount(0);
  const first = page.getByRole("button", {
    name: "View Obturator, photo 1",
    exact: true,
  });
  await first.click();
  const viewer = page.getByRole("dialog", { name: "Obturator photo viewer" });
  await expect(viewer).toBeVisible();
  const image = viewer.getByRole("img");
  await expect
    .poll(() =>
      image.evaluate((element) => (element as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await viewer.getByRole("button", { name: "Next photo" }).click();
  await expect(
    viewer.getByText("Obturator · Photo 2 of 6", { exact: true }),
  ).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(
    viewer.getByText("Obturator · Photo 1 of 6", { exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).not.toBeVisible();
  await expect(first).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/");
  await expect(page.locator("#case-studies .case-preview-card")).toHaveCount(4);
});
