import { describe, expect, it, vi } from "vitest";
import { provisionStaff } from "../../scripts/lib/provision-staff.mjs";
function fixture() {
  const limit = vi.fn().mockResolvedValue({ error: null });
  const insert = vi.fn().mockResolvedValue({ error: null });
  const generateLink = vi.fn().mockResolvedValue({
    data: {
      user: { id: "synthetic-id" },
      properties: { hashed_token: "synthetic-token" },
    },
    error: null,
  });
  return {
    client: {
      from: () => ({ select: () => ({ limit }), insert }),
      auth: { admin: { generateLink } },
    },
    limit,
    insert,
    generateLink,
  };
}
describe("trusted staff provisioning", () => {
  it("checks table access before creating an Auth account", async () => {
    const f = fixture();
    f.limit.mockResolvedValue({
      error: { message: "synthetic-private-error" },
    });
    await expect(
      provisionStaff(f.client, "synthetic@example.com", "doctor"),
    ).rejects.toMatchObject({ stage: "database_preflight" });
    expect(f.generateLink).not.toHaveBeenCalled();
    expect(f.insert).not.toHaveBeenCalled();
  });
  it("sanitizes thrown provider errors", async () => {
    const f = fixture();
    f.generateLink.mockRejectedValue(new Error("synthetic-private-token"));
    await expect(
      provisionStaff(f.client, "synthetic@example.com", "doctor"),
    ).rejects.toMatchObject({
      stage: "invite_generation",
      message: "Staff invitation failed at invite_generation",
    });
    expect(f.insert).not.toHaveBeenCalled();
  });
  it("stops when invitation generation is rejected", async () => {
    const f = fixture();
    f.generateLink.mockResolvedValue({ data: null, error: {} });
    await expect(
      provisionStaff(f.client, "synthetic@example.com", "doctor"),
    ).rejects.toMatchObject({ stage: "invite_generation" });
    expect(f.insert).not.toHaveBeenCalled();
  });
  it("does not return an invitation when role insertion fails", async () => {
    const f = fixture();
    f.insert.mockResolvedValue({
      error: { message: "synthetic-private-error" },
    });
    await expect(
      provisionStaff(f.client, "synthetic@example.com", "doctor"),
    ).rejects.toMatchObject({ stage: "staff_profile" });
  });
  it("inserts the explicit operator role after a successful preflight", async () => {
    const f = fixture();
    expect(
      await provisionStaff(f.client, "synthetic@example.com", "doctor"),
    ).toEqual({ id: "synthetic-id", tokenHash: "synthetic-token" });
    expect(f.limit).toHaveBeenCalledWith(0);
    expect(f.insert).toHaveBeenCalledWith({
      id: "synthetic-id",
      role: "doctor",
      active: true,
    });
  });
});
