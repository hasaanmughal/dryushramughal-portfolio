import { expect, it } from "vitest";
import {
  countryForInternationalPhone,
  normalizeBookingPhone,
  phoneCountries,
  searchPhoneCountries,
} from "../../src/features/appointments/phone";
import {
  displayTimezones,
  slotTimeLabel,
} from "../../src/features/appointments/timezones";

it("finds countries by name, ISO code and international calling code", () => {
  expect(
    searchPhoneCountries("pakistan").some((item) => item.country === "PK"),
  ).toBe(true);
  expect(
    searchPhoneCountries(" gb ").some((item) => item.country === "GB"),
  ).toBe(true);
  expect(
    searchPhoneCountries("+44").some((item) => item.country === "GB"),
  ).toBe(true);
  expect(searchPhoneCountries("no such country")).toEqual([]);
  expect(new Set(phoneCountries.map((item) => item.country)).size).toBe(
    phoneCountries.length,
  );
});
it("normalizes national trunk prefixes and formatting without duplicating country codes", () => {
  expect(normalizeBookingPhone("0300 1234567", "PK")).toBe("+923001234567");
  expect(normalizeBookingPhone("+92 300 1234567", "PK")).toBe("+923001234567");
  expect(normalizeBookingPhone("020 7946 0018", "GB")).toBe("+442079460018");
  expect(normalizeBookingPhone("(202) 555-0123", "US")).toBe("+12025550123");
});
it("rejects impossible numbers, text, extensions and mismatched country prefixes", () => {
  for (const value of [
    "123",
    "call me 03001234567",
    "03001234567 ext 4",
    "<script>",
    "+44 20 7946 0018",
  ])
    expect(normalizeBookingPhone(value, "PK")).toBe("");
});
it("detects a country from an explicitly international number only", () => {
  expect(countryForInternationalPhone("+44 20 7946 0018")).toBe("GB");
  expect(countryForInternationalPhone("03001234567")).toBeUndefined();
});
it("provides supported display zones and labels cross-date conversions explicitly", () => {
  expect(displayTimezones).toContain("UTC");
  expect(displayTimezones).toContain("Asia/Karachi");
  const instant = "2026-12-12T21:30:00Z";
  expect(slotTimeLabel(instant, "Asia/Karachi", "Asia/Karachi")).toMatch(
    /2:30/,
  );
  const converted = slotTimeLabel(instant, "America/New_York", "Asia/Karachi");
  expect(converted).toMatch(/12/);
  expect(converted).toMatch(/Dec/);
  expect(converted).toMatch(/4:30/);
});
