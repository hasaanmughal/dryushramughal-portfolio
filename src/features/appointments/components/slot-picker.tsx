"use client";
import { useEffect, useState } from "react";
import { slotResult } from "../schemas";
import { displayTimezones, slotTimeLabel } from "../timezones";
export type Choice = { id: string; name: string; timezone?: string };
export function SlotPicker({
  clinics,
  services,
  staff = false,
  initialClinic = "",
  initialService = "",
}: {
  clinics: Choice[];
  services: Choice[];
  staff?: boolean;
  initialClinic?: string;
  initialService?: string;
}) {
  const [clinic, setClinic] = useState(initialClinic),
    [service, setService] = useState(initialService),
    [date, setDate] = useState("");
  const [slots, setSlots] = useState<{ starts_at: string; ends_at: string }[]>(
      [],
    ),
    [selected, setSelected] = useState("");
  const [message, setMessage] = useState(
    "Choose a clinic, service and date to see times.",
  );
  const timezone =
    clinics.find((item) => item.id === clinic)?.timezone || "Asia/Karachi";
  const [viewTimezone, setViewTimezone] = useState("clinic");
  const displayTimezone = viewTimezone === "clinic" ? timezone : viewTimezone;
  useEffect(() => {
    const abort = new AbortController();
    if (clinic && service && date)
      void (async () => {
        setMessage("Checking available times…");
        setSlots([]);
        setSelected("");
        try {
          const query = new URLSearchParams({
            clinicId: clinic,
            serviceId: service,
            date,
          });
          const response = await fetch(
            `/api/v1/${staff ? "admin/availability/slots" : "availability"}?${query}`,
            { cache: "no-store", signal: abort.signal },
          );
          const body = await response.json();
          if (abort.signal.aborted) return;
          if (!response.ok) {
            setMessage(
              body.error?.message ?? "Availability is temporarily unavailable.",
            );
            return;
          }
          const result = slotResult.parse(body.data);
          setSlots(result.slots);
          setMessage(
            result.slots.length
              ? "Choose an available time below."
              : "No times are available on this date. Try another day.",
          );
        } catch {
          if (!abort.signal.aborted)
            setMessage("Unable to load availability. Please try again.");
        }
      })();
    return () => abort.abort();
  }, [clinic, service, date, staff]);
  const reset = () => {
    setSlots([]);
    setSelected("");
  };
  return (
    <div className="booking-fields">
      {(!clinics.length || !services.length) && (
        <p className="field-wide notice" role="status">
          Booking options are not available yet. The clinic needs to publish a
          clinic and service and configure its working hours before times can be
          selected. Please check back later.
        </p>
      )}
      <p className="field-wide">
        <label htmlFor="booking-timezone">Time zone for displayed times</label>
        <select
          id="booking-timezone"
          name="display_timezone"
          value={viewTimezone}
          onChange={(event) => setViewTimezone(event.target.value)}
        >
          <option value="clinic">Clinic time · {timezone}</option>
          {displayTimezones.map((zone) => (
            <option key={zone} value={zone}>
              {zone.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </p>
      <p>
        <label htmlFor="booking-clinic">Clinic</label>
        <select
          id="booking-clinic"
          name="clinic_id"
          value={clinic}
          required
          onChange={(event) => {
            setClinic(event.target.value);
            reset();
          }}
        >
          <option value="">Choose a clinic</option>
          {clinics.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </p>
      <p>
        <label htmlFor="booking-service">Service</label>
        <select
          id="booking-service"
          name="service_id"
          value={service}
          required
          onChange={(event) => {
            setService(event.target.value);
            reset();
          }}
        >
          <option value="">Choose a service</option>
          {services.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </p>
      <p>
        <label htmlFor="booking-date">
          Visit date · clinic time ({timezone})
        </label>
        <input
          id="booking-date"
          name="date"
          type="date"
          min={new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(
            new Date(),
          )}
          required
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            reset();
          }}
        />
      </p>
      <p>
        <label htmlFor="booking-start">
          Available time · {displayTimezone}
        </label>
        <select
          id="booking-start"
          name="starts_at"
          value={selected}
          required
          onChange={(event) => setSelected(event.target.value)}
        >
          <option value="">Choose a time</option>
          {slots.map((slot) => (
            <option key={slot.starts_at} value={slot.starts_at}>
              {slotTimeLabel(slot.starts_at, displayTimezone, timezone)}
            </option>
          ))}
        </select>
      </p>
      <p className="field-wide" role="status">
        {message} The visit date follows {timezone}. Available times are
        displayed in {displayTimezone}.
      </p>
    </div>
  );
}
