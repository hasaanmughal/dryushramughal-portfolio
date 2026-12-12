import { staffForPage } from "../../../../../features/auth/server";
import { bookingChoices } from "../../../../../features/appointments/choices";
import { AvailabilityEditor } from "../../../../../features/availability/editor";
export default async function AvailabilityPage() {
  const staff = await staffForPage();
  let choices;
  try {
    choices = await bookingChoices();
  } catch {
    return (
      <main>
        <h1>Availability</h1>
        <p>
          Clinic information is temporarily unavailable. Please retry later.
        </p>
      </main>
    );
  }
  return (
    <main>
      <span className="eyebrow">Working hours & exceptions</span>
      <h1>Availability</h1>
      <p>
        {staff.role === "doctor"
          ? "Manage recurring clinic hours, closures and replacement intervals."
          : "Review clinic hours and exceptions. Changes are restricted to the doctor."}
      </p>
      <AvailabilityEditor
        clinics={choices.clinics}
        canEdit={staff.role === "doctor"}
      />
    </main>
  );
}
