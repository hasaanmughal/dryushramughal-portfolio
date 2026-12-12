import { expect, it } from "vitest";
import { bookingCodeEmail } from "../../src/lib/notifications/booking-code-template";

it("preserves leading-zero codes in accessible HTML and plain text without remote tracking", () => {
  const message = bookingCodeEmail("000123");
  expect(message.htmlContent).toContain('lang="en"');
  expect(message.htmlContent).toContain("000123");
  expect(message.textContent).toContain("\n\n000123\n\n");
  expect(message.textContent).toContain("10 minutes");
  expect(message.htmlContent).not.toMatch(/<script|<img|https?:\/\//i);
});
it("rejects malformed codes instead of interpolating arbitrary HTML", () => {
  for (const value of ["12345", "1234567", "<img>", "123\n45"])
    expect(() => bookingCodeEmail(value)).toThrow(
      "Invalid verification code format",
    );
});
