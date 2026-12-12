import { expect, test } from "@playwright/test";
test("supporting pages are reachable and detail/private routes fail closed", async ({
  page,
  request,
}) => {
  for (const [path, title] of [
    ["/resources", "A little guidance, all together."],
    ["/case-studies", "Case studies & published work."],
    ["/publications", "Published work, in focus."],
    ["/clinics", "Find your way to the clinic."],
    ["/testimonials", "Patient perspectives."],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  }
  expect((await request.get("/services/invalid")).status()).toBe(404);
  expect((await request.get("/publications/invalid")).status()).toBe(404);
  await page.goto(
    "/admin/content/services/00000000-0000-4000-8000-000000000001/preview",
  );
  await expect(page).toHaveURL(/\/admin\/login/);
});
