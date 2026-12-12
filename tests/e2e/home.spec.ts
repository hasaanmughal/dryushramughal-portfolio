import { expect, test } from "@playwright/test";

test("portfolio clearly states booking is unavailable", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Care. Connection.",
  );
  await expect(
    page.getByText("Appointment requests are not yet available.", {
      exact: true,
    }),
  ).toBeVisible();
});
