import { describe, expect, it, vi } from "vitest";
import {
  acceptStaffInvite,
  AuthFailure,
  loginStaff,
  requireStaff,
  type AuthGateway,
} from "../../src/features/auth/model";

const userId = "00000000-0000-4000-8000-000000000100";
function gateway(overrides: Partial<AuthGateway> = {}): AuthGateway {
  return {
    getUser: vi.fn(async () => ({ id: userId })),
    readStaff: vi.fn(async () => ({
      id: userId,
      role: "doctor",
      active: true,
    })),
    signIn: vi.fn(async () => {}),
    verifyInvite: vi.fn(async () => {}),
    updatePassword: vi.fn(async () => {}),
    signOut: vi.fn(async () => {}),
    ...overrides,
  };
}

describe("staff authorization", () => {
  it("requires an authoritative user, not a client-provided session claim", async () => {
    const auth = gateway({ getUser: vi.fn(async () => null) });
    await expect(requireStaff(auth)).rejects.toMatchObject({
      code: "UNAUTHORIZED",
      status: 401,
    });
    expect(auth.readStaff).not.toHaveBeenCalled();
  });
  it.each([
    null,
    { id: userId, role: "doctor", active: false },
    { id: userId, role: "owner", active: true },
    {
      id: "00000000-0000-4000-8000-000000000101",
      role: "doctor",
      active: true,
    },
  ])(
    "denies missing, inactive, unknown or mismatched staff: %j",
    async (profile) => {
      await expect(
        requireStaff(gateway({ readStaff: async () => profile })),
      ).rejects.toMatchObject({ code: "FORBIDDEN", status: 403 });
    },
  );
  it("allows both active roles but restricts doctor-only operations", async () => {
    const auth = gateway({
      readStaff: async () => ({
        id: userId,
        role: "receptionist",
        active: true,
      }),
    });
    expect((await requireStaff(auth)).role).toBe("receptionist");
    await expect(requireStaff(auth, ["doctor"])).rejects.toMatchObject({
      status: 403,
    });
    expect((await requireStaff(gateway(), ["doctor"])).role).toBe("doctor");
  });
  it("rechecks active status on subsequent requests", async () => {
    const readStaff = vi
      .fn()
      .mockResolvedValueOnce({ id: userId, role: "doctor", active: true })
      .mockResolvedValueOnce({ id: userId, role: "doctor", active: false });
    const auth = gateway({ readStaff });
    await requireStaff(auth);
    await expect(requireStaff(auth)).rejects.toMatchObject({ status: 403 });
  });
  it("fails closed when the role database is unavailable", async () => {
    await expect(
      requireStaff(
        gateway({
          readStaff: async () => {
            throw new AuthFailure("SERVICE_UNAVAILABLE", 503, "Unavailable");
          },
        }),
      ),
    ).rejects.toMatchObject({ status: 503 });
  });
});

describe("login and invitation lifecycle", () => {
  it.each(["", "a".repeat(55), "a".repeat(57), "a".repeat(64), "z".repeat(56)])(
    "rejects malformed invite hashes before calling the provider (%#)",
    async (tokenHash) => {
      const auth = gateway();
      await expect(
        acceptStaffInvite(auth, { tokenHash, password: "synthetic-password" }),
      ).rejects.toMatchObject({
        status: 400,
        message:
          "Open the complete invitation link from the file again, then choose your password.",
      });
      expect(auth.verifyInvite).not.toHaveBeenCalled();
    },
  );
  const input = {
    email: "synthetic@example.com",
    password: "synthetic-password",
  };
  it("checks credentials then staff before returning only safe profile fields", async () => {
    const auth = gateway();
    expect(await loginStaff(auth, input)).toEqual({
      id: userId,
      role: "doctor",
      active: true,
    });
    expect(auth.signIn).toHaveBeenCalledWith(input.email, input.password);
  });
  it("rejects unexpected role assignment and invalid credentials before provider calls", async () => {
    const auth = gateway();
    await expect(
      loginStaff(auth, { ...input, role: "doctor" }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      loginStaff(auth, { ...input, email: "invalid" }),
    ).rejects.toMatchObject({ status: 400 });
    expect(auth.signIn).not.toHaveBeenCalled();
  });
  it("uses a generic login error and clears an unprovisioned account session", async () => {
    const auth = gateway({ readStaff: async () => null });
    await expect(loginStaff(auth, input)).rejects.toMatchObject({
      code: "UNAUTHORIZED",
      message: "Unable to sign in with these credentials.",
    });
    expect(auth.signOut).toHaveBeenCalledOnce();
  });
  it("preserves rate-limit failures", async () => {
    const auth = gateway({
      signIn: async () => {
        throw new AuthFailure("RATE_LIMITED", 429, "Try later");
      },
    });
    await expect(loginStaff(auth, input)).rejects.toMatchObject({
      status: 429,
    });
    expect(auth.readStaff).not.toHaveBeenCalled();
  });
  it("accepts only a valid invitation and never allows role selection", async () => {
    const auth = gateway();
    await expect(
      acceptStaffInvite(auth, {
        tokenHash: "a".repeat(56),
        password: input.password,
      }),
    ).resolves.toMatchObject({ role: "doctor" });
    expect(auth.verifyInvite).toHaveBeenCalledWith("a".repeat(56));
    expect(auth.updatePassword).toHaveBeenCalledWith(input.password);
    await expect(
      acceptStaffInvite(auth, { tokenHash: "a".repeat(56), password: "short" }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      acceptStaffInvite(auth, {
        tokenHash: "a".repeat(56),
        password: input.password,
        role: "doctor",
      }),
    ).rejects.toMatchObject({ status: 400 });
  });
  it("does not set a password for unprovisioned or revoked invitations", async () => {
    const auth = gateway({ readStaff: async () => null });
    await expect(
      acceptStaffInvite(auth, {
        tokenHash: "a".repeat(56),
        password: input.password,
      }),
    ).rejects.toMatchObject({ status: 403 });
    expect(auth.updatePassword).not.toHaveBeenCalled();
    expect(auth.signOut).toHaveBeenCalledOnce();
  });
  it("requires a new invitation after provider rejection", async () => {
    const auth = gateway({
      verifyInvite: async () => {
        throw new AuthFailure("UNAUTHORIZED", 401, "Invalid or expired");
      },
    });
    await expect(
      acceptStaffInvite(auth, {
        tokenHash: "b".repeat(56),
        password: input.password,
      }),
    ).rejects.toMatchObject({ status: 401 });
    expect(auth.updatePassword).not.toHaveBeenCalled();
  });
  it("clears the session if password update fails", async () => {
    const auth = gateway({
      updatePassword: async () => {
        throw new AuthFailure("SERVICE_UNAVAILABLE", 503, "Unavailable");
      },
    });
    await expect(
      acceptStaffInvite(auth, {
        tokenHash: "a".repeat(56),
        password: input.password,
      }),
    ).rejects.toMatchObject({ status: 503 });
    expect(auth.signOut).toHaveBeenCalledOnce();
  });
});
