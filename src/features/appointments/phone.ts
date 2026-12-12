import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/min";

const names = new Intl.DisplayNames(["en"], { type: "region" });
export const phoneCountries = getCountries()
  .map((country) => ({
    country,
    name: names.of(country) || country,
    callingCode: `+${getCountryCallingCode(country)}`,
  }))
  .sort((a, b) => a.name.localeCompare(b.name, "en"));

export function searchPhoneCountries(query: string) {
  const search = query.trim().toLocaleLowerCase("en");
  return phoneCountries.filter((item) =>
    `${item.name} ${item.country} ${item.callingCode}`
      .toLocaleLowerCase("en")
      .includes(search),
  );
}

export function normalizeBookingPhone(value: string, country: CountryCode) {
  if (!/^[+0-9 ()-]{1,32}$/.test(value.trim())) return "";
  const phone = parsePhoneNumberFromString(value.trim(), {
    defaultCountry: country,
    extract: false,
  });
  if (
    !phone ||
    phone.ext ||
    !phone.isPossible() ||
    phone.countryCallingCode !== getCountryCallingCode(country)
  )
    return "";
  return phone.number;
}

export function countryForInternationalPhone(
  value: string,
): CountryCode | undefined {
  return value.trim().startsWith("+")
    ? parsePhoneNumberFromString(value, { extract: false })?.country
    : undefined;
}
