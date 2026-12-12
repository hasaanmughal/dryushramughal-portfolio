import { z } from "zod";

export const staffSchema = z.object({
  id: z.uuid(),
  role: z.enum(["doctor", "receptionist"]),
  active: z.literal(true),
});
export type Staff = z.infer<typeof staffSchema>;
export type StaffRole = Staff["role"];
export type AuthCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "RATE_LIMITED"
  | "SERVICE_UNAVAILABLE";
export class AuthFailure extends Error {
  constructor(
    public readonly code: AuthCode,
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export interface AuthGateway {
  getUser(): Promise<{ id: string } | null>;
  readStaff(id: string): Promise<unknown>;
  signIn(email: string, password: string): Promise<void>;
  verifyInvite(tokenHash: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
  signOut(): Promise<void>;
}

export const loginSchema = z
  .object({
    email: z
      .email()
      .max(254)
      .transform((email) => email.trim()),
    password: z.string().min(1).max(128),
  })
  .strict();
export const inviteSchema = z
  .object({
    // Supabase GenerateTokenHash uses hex-encoded SHA-224 (28 bytes).
    tokenHash: z.string().regex(/^[a-f0-9]{56}$/),
    password: z.string().min(12).max(128),
  })
  .strict();

export async function requireStaff(
  gateway: AuthGateway,
  roles: readonly StaffRole[] = ["doctor", "receptionist"],
): Promise<Staff> {
  const user = await gateway.getUser();
  if (!user)
    throw new AuthFailure(
      "UNAUTHORIZED",
      401,
      "Sign in with an invited staff account.",
    );
  const result = staffSchema.safeParse(await gateway.readStaff(user.id));
  if (
    !result.success ||
    result.data.id !== user.id ||
    !roles.includes(result.data.role)
  ) {
    throw new AuthFailure(
      "FORBIDDEN",
      403,
      "This account does not have access.",
    );
  }
  return result.data;
}

export async function loginStaff(
  gateway: AuthGateway,
  input: unknown,
): Promise<Staff> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success)
    throw new AuthFailure(
      "VALIDATION_ERROR",
      400,
      "Enter a valid email and password.",
    );
  await gateway.signIn(parsed.data.email, parsed.data.password);
  try {
    return await requireStaff(gateway);
  } catch (error) {
    // Do not retain a session for an authenticated but unprovisioned account.
    await gateway.signOut().catch(() => undefined);
    if (
      error instanceof AuthFailure &&
      (error.status === 401 || error.status === 403)
    ) {
      throw new AuthFailure(
        "UNAUTHORIZED",
        401,
        "Unable to sign in with these credentials.",
      );
    }
    throw error;
  }
}

export async function acceptStaffInvite(
  gateway: AuthGateway,
  input: unknown,
): Promise<Staff> {
  const parsed = inviteSchema.safeParse(input);
  if (!parsed.success)
    throw new AuthFailure(
      "VALIDATION_ERROR",
      400,
      parsed.error.issues.some((issue) => issue.path[0] === "tokenHash")
        ? "Open the complete invitation link from the file again, then choose your password."
        : "Choose a password of 12 to 128 characters.",
    );
  await gateway.verifyInvite(parsed.data.tokenHash);
  try {
    const staff = await requireStaff(gateway);
    await gateway.updatePassword(parsed.data.password);
    return staff;
  } catch (error) {
    await gateway.signOut().catch(() => undefined);
    throw error;
  }
}
