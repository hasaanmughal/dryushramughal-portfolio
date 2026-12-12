import { expect, test } from "@playwright/test";
test("private table names and invalid public resources are not exposed", async ({
  request,
}) => {
  for (const name of ["staff_profiles", "appointments", "audit_logs"]) {
    const response = await request.get(`/api/v1/content/${name}`);
    expect(response.status()).toBe(404);
    expect((await response.json()).error.code).toBe("NOT_FOUND");
  }
});
test("unknown portfolio sections and unsafe article slugs return not found", async ({
  request,
}) => {
  expect((await request.get("/portfolio/appointments")).status()).toBe(404);
  expect((await request.get("/articles/INVALID_SLUG")).status()).toBe(404);
});
