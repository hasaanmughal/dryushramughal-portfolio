import { expect, test } from "@playwright/test";

test("laptop layouts keep navigation and booking within the viewport", async ({
  page,
}) => {
  await page.goto("/");
  const animatedTitle = page.locator(".hero-type-text");
  expect(
    await animatedTitle.evaluate(
      (element) => getComputedStyle(element).animationName,
    ),
  ).toBe("hero-type-reveal");
  await animatedTitle.evaluate(async (element) => {
    await Promise.all(
      element.getAnimations().map((animation) => animation.finished),
    );
  });
  expect(
    await animatedTitle.evaluate(
      (element) => getComputedStyle(element).clipPath,
    ),
  ).toBe("inset(0px 0% 0px 0px)");
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 1440, height: 900 },
    { width: 1512, height: 982 },
  ]) {
    await page.setViewportSize(viewport);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const title = page.locator(".hero-title");
    expect(
      await title.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    ).toBe(true);
    const navigation = page.getByRole("navigation", {
      name: "Main navigation",
    });
    await expect(navigation).toBeVisible();
    const bounds = await navigation.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width);
    await navigation.getByRole("link", { name: "Book", exact: true }).click();
    await expect(page).toHaveURL(/\/#book$/);
    await expect(page.locator("#booking-title")).toBeInViewport();
    const panel = page.locator(".home-booking-panel");
    expect(
      await panel.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page
      .locator(".hero-title")
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await page
      .locator(".hero-type-text")
      .evaluate((element) => getComputedStyle(element).animationName),
  ).toBe("none");
  await expect(
    page.getByRole("heading", { level: 1, name: "Meet Dr Yushra" }),
  ).toBeVisible();

  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe("auto");
  expect(
    await page
      .locator(".button")
      .first()
      .evaluate((element) => getComputedStyle(element).transitionDuration),
  ).toBe("0s");
});
