import { staffForPage } from "../../../../../features/auth/server";
import { bookingChoices } from "../../../../../features/appointments/choices";
import { StaffBoard } from "../../../../../features/appointments/components/staff-board";
export default async function AppointmentsPage() {
  await staffForPage();
  let choices;
  try {
    choices = await bookingChoices();
  } catch {
    return (
      <main>
        <h1>Appointments</h1>
        <p>
          Clinic and service information is temporarily unavailable. Please
          retry later.
        </p>
      </main>
    );
  }
  return (
    <main>
      <span className="eyebrow">Your schedule</span>
      <h1>Appointments</h1>
      <p>
        Review requests, register walk-ins and manage appointment status. All
        contact information stays within this protected workspace.
      </p>
      <StaffBoard
        {...choices}
        enabled={process.env.APPOINTMENTS_ENABLED === "true"}
      />
    </main>
  );
}
