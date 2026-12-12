export const displayTimezones = [
  ...new Set(["UTC", "Asia/Karachi", ...Intl.supportedValuesOf("timeZone")]),
].sort();

export function slotTimeLabel(
  instant: string,
  displayTimezone: string,
  clinicTimezone: string,
) {
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: displayTimezone,
    ...(displayTimezone === clinicTimezone
      ? {}
      : { month: "short", day: "numeric" }),
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(instant));
}
