import { expect, test } from "@playwright/test";
test("booking stays disabled and staff scheduling requires authentication", async ({
  page,
  request,
}) => {
  await page.goto("/book");
  await expect(page).toHaveURL(/\/#book$/);
  await expect(
    page.getByRole("heading", { name: "Book an appointment", exact: true }),
  ).toBeVisible();
  expect(
    await page
      .locator("#book")
      .evaluate((section) => section.nextElementSibling?.id),
  ).toBe("fees");
  await expect(
    page.getByRole("button", { name: "Send appointment request" }),
  ).toBeDisabled();
  const result = await request.post("/api/v1/appointments", { data: {} });
  expect(result.status()).toBe(503);
  expect((await result.json()).error.code).toBe("BOOKING_DISABLED");
  await page.goto("/admin/appointments");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.goto("/admin/availability");
  await expect(page).toHaveURL(/\/admin\/login/);
});
