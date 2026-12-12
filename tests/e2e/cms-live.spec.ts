import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID, randomBytes } from "node:crypto";

test("doctor can create edit and delete a synthetic service through the CMS form", async ({
  page,
  baseURL,
}) => {
  test.skip(
    process.env.RUN_LIVE_CMS !== "true",
    "Explicit manual hosted CMS check only; creates one disposable account and draft service.",
  );
  test.setTimeout(45000);
  const origin = new URL(baseURL!).origin;
  expect(["localhost", "127.0.0.1"]).toContain(new URL(origin).hostname);
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  let userId: string | undefined, recordId: string | undefined;
  const name = `Synthetic browser service ${randomUUID()}`;
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  try {
    const email = `cms-browser-${randomUUID()}@example.invalid`,
      password = randomBytes(32).toString("base64url");
    const created = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    expect(Boolean(created.error)).toBe(false);
    userId = created.data.user!.id;
    const inserted = await admin
      .from("staff_profiles")
      .insert({ id: userId, role: "doctor", active: true });
    expect(Boolean(inserted.error)).toBe(false);
    // API login keeps generated credentials out of browser form/error snapshots.
    const login = await page.request.post(origin + "/api/v1/auth/login", {
      headers: { Origin: origin },
      data: { email, password },
    });
    expect(login.status()).toBe(200);
    await page.goto("/admin/content/services");
    // The local Next development badge can cover the unstyled submit button.
    // Hide only development tooling in this test; production has no portal.
    await page.addStyleTag({
      content: "nextjs-portal { display: none !important; }",
    });
    await expect(
      page.getByRole("heading", { name: "Services", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Save content", exact: true }),
    ).toBeEnabled();
    await page.getByLabel("Service name", { exact: true }).fill(name);
    await page.getByLabel("Duration in minutes").fill("30");
    await page.getByLabel("Fee in PKR (optional)").fill("0");
    expect(
      await page.locator("form").evaluate((form: HTMLFormElement) =>
        Array.from(form.elements)
          .filter(
            (element): element is HTMLInputElement =>
              element instanceof HTMLInputElement,
          )
          .filter((element) => !element.validity.valid)
          .map((element) => ({
            name: element.name,
            message: element.validationMessage,
          })),
      ),
    ).toEqual([]);
    const response = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        new URL(response.url()).pathname === "/api/v1/admin/content/services",
    );
    await page
      .getByRole("button", { name: "Save content", exact: true })
      .click();
    await expect(page.getByRole("status")).toContainText(
      /Loading|saved|Unable|Check|Please/,
      { timeout: 10000 },
    );
    expect(browserErrors).toEqual([]);
    const saved = await response;
    expect(saved.status()).toBe(201);
    recordId = (await saved.json()).data.id;
    const row = page.getByRole("listitem").filter({ hasText: name });
    await expect(row).toBeVisible();
    await expect(row).toContainText("Draft");
    await row.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(page.getByLabel("Fee in PKR (optional)")).toHaveValue("0");
    await page
      .getByLabel("Service name", { exact: true })
      .fill(name + " updated");
    const edited = page.waitForResponse(
      (response) =>
        response.request().method() === "PUT" &&
        new URL(response.url()).pathname.endsWith("/" + recordId),
    );
    await page
      .getByRole("button", { name: "Save content", exact: true })
      .click();
    expect((await edited).status()).toBe(200);
    const updatedRow = page
      .getByRole("listitem")
      .filter({ hasText: name + " updated" });
    await expect(updatedRow).toBeVisible();
    page.once("dialog", (dialog) => dialog.accept());
    const removed = page.waitForResponse(
      (response) =>
        response.request().method() === "DELETE" &&
        new URL(response.url()).pathname.endsWith("/" + recordId),
    );
    await updatedRow
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    expect((await removed).status()).toBe(200);
    recordId = undefined;
    await expect(updatedRow).toHaveCount(0);
  } finally {
    if (recordId) {
      const current = await page.request.get(
        `${origin}/api/v1/admin/content/services/${recordId}`,
      );
      if (current.status() === 200) {
        const row = (await current.json()).data;
        expect(
          (
            await page.request.delete(
              `${origin}/api/v1/admin/content/services/${recordId}`,
              {
                headers: { Origin: origin },
                data: { expected_updated_at: row.updated_at },
              },
            )
          ).status(),
        ).toBe(200);
      }
    }
    if (userId)
      expect(Boolean((await admin.auth.admin.deleteUser(userId)).error)).toBe(
        false,
      );
  }
});
