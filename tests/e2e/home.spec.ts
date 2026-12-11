import { expect, test } from "@playwright/test";

test("placeholder clearly states booking is unavailable", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Doctor portfolio",
  );
  await expect(
    page.getByText("Appointment requests are not yet available.", {
      exact: false,
    }),
  ).toBeVisible();
});
