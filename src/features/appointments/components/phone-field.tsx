"use client";
import { useEffect, useRef, useState } from "react";
import type { CountryCode } from "libphonenumber-js/min";
import {
  countryForInternationalPhone,
  normalizeBookingPhone,
  phoneCountries,
  searchPhoneCountries,
} from "../phone";

export function PhoneField() {
  const [country, setCountry] = useState<CountryCode>("PK");
  const [value, setValue] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    search = useRef<HTMLInputElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    input = useRef<HTMLInputElement>(null);
  const selected = phoneCountries.find((item) => item.country === country)!;
  const normalized = normalizeBookingPhone(value, country);
  const invalid = value.length > 0 && !normalized;
  useEffect(() => {
    input.current?.setCustomValidity(
      invalid
        ? "Enter a possible phone number for the selected country, including its area or mobile code."
        : "",
    );
  }, [invalid]);
  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div
      className="phone-field"
      ref={root}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <label htmlFor="contact-phone">Phone</label>
      <button
        ref={trigger}
        type="button"
        className="phone-country-trigger"
        aria-expanded={open}
        aria-controls="phone-country-picker"
        onClick={() => {
          setQuery("");
          setOpen((value) => !value);
        }}
      >
        <span>
          {selected.name} <strong>{selected.callingCode}</strong>
        </span>
        <span aria-hidden="true">⌄</span>
      </button>
      {open && (
        <div id="phone-country-picker" className="phone-country-picker">
          <label htmlFor="phone-country-search">
            Search country or calling code
          </label>
          <input
            id="phone-country-search"
            ref={search}
            type="search"
            autoComplete="off"
            value={query}
            maxLength={100}
            onChange={(event) => setQuery(event.target.value)}
          />
          <label htmlFor="phone-country-select">Country calling code</label>
          <select
            id="phone-country-select"
            size={6}
            value={country}
            onChange={(event) => {
              setCountry(event.target.value as CountryCode);
              setOpen(false);
              trigger.current?.focus();
            }}
          >
            {searchPhoneCountries(query).map((item) => (
              <option key={item.country} value={item.country}>
                {item.name} ({item.callingCode})
              </option>
            ))}
          </select>
          {searchPhoneCountries(query).length === 0 && (
            <p role="status">
              No countries found. Try a name, two-letter country code or calling
              code.
            </p>
          )}
        </div>
      )}
      <input
        ref={input}
        id="contact-phone"
        type="tel"
        autoComplete="tel-national"
        required
        maxLength={32}
        value={value}
        aria-describedby="contact-phone-help"
        aria-invalid={touched && invalid ? true : undefined}
        placeholder="Phone number"
        onBlur={() => setTouched(true)}
        onChange={(event) => {
          setValue(event.target.value);
          const detected = countryForInternationalPhone(event.target.value);
          if (detected) setCountry(detected);
        }}
      />
      <input type="hidden" name="contact_phone" value={normalized} />
      <p
        id="contact-phone-help"
        className="phone-hint"
        role={touched && invalid ? "alert" : undefined}
      >
        {touched && invalid
          ? "Check the number and selected country. Include the area or mobile code."
          : "Enter your local number, including area or mobile code. The country code is added automatically."}
      </p>
    </div>
  );
}
