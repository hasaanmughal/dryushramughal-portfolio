import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionClient } from "../../lib/supabase/session";
import { createAuthGateway } from "./gateway";
import { AuthFailure, requireStaff, type StaffRole } from "./model";

export async function staffForPage(roles?: readonly StaffRole[]) {
  const store = await cookies();
  let staff;
  try {
    const client = createSessionClient({
      getAll: () => store.getAll(),
      setAll: () => {
        /* Proxy owns refresh cookies before rendering. */
      },
    });
    staff = await requireStaff(createAuthGateway(client), roles);
  } catch (error) {
    if (error instanceof AuthFailure && error.status === 401)
      redirect("/admin/login");
    if (error instanceof AuthFailure && error.status === 403)
      redirect("/admin/access-denied");
    redirect("/admin/login?unavailable=1");
  }
  return staff;
}
