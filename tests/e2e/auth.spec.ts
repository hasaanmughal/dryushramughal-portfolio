import { expect, test } from "@playwright/test";

test("staff login is accessible without offering public registration", async ({
  page,
}) => {
  await page.goto("/admin/login");
  await expect(
    page.getByRole("heading", { name: "Staff sign in" }),
  ).toBeVisible();
  await expect(page.getByLabel("Staff email")).toHaveAttribute(
    "autocomplete",
    "username",
  );
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "type",
    "password",
  );
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /register|sign up/i }),
  ).toHaveCount(0);
});

test("unconfigured admin routes fail closed without exposing a dashboard", async ({
  page,
  request,
}) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login\?unavailable=1$/);
  await expect(
    page.getByText(
      "Staff access is not configured or is temporarily unavailable.",
    ),
  ).toBeVisible();
  const response = await request.get("/api/v1/admin/session");
  expect(response.status()).toBe(503);
  expect((await response.json()).error.code).toBe("SERVICE_UNAVAILABLE");
  expect(response.headers()["cache-control"]).toContain("no-store");
});

test("invitation fragment is removed from history and submitted only in the POST body", async ({
  page,
}) => {
  const token = "a".repeat(56);
  await page.route("**/api/v1/auth/accept-invite", async (route) => {
    expect(route.request().url()).not.toContain(token);
    expect(route.request().postDataJSON()).toEqual({
      tokenHash: token,
      password: "synthetic-password",
    });
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({
        error: { message: "The invitation is invalid or expired." },
      }),
    });
  });
  await page.goto(`/admin/accept-invite#token_hash=${token}`);
  await expect(page).toHaveURL(/\/admin\/accept-invite$/);
  await page.getByLabel("Choose a password").fill("synthetic-password");
  await page.getByRole("button", { name: "Accept invitation" }).click();
  await expect(page.getByRole("status")).toContainText("invalid or expired");
});
