export class InvitationFailure extends Error {
  constructor(stage) {
    super(`Staff invitation failed at ${stage}`);
    this.stage = stage;
  }
}
async function atStage(stage, operation) {
  try {
    return await operation();
  } catch {
    throw new InvitationFailure(stage);
  }
}
/** Never logs provider payloads or returns an invite before role insertion. */
export async function provisionStaff(client, email, role) {
  await atStage("database_preflight", async () => {
    const { error } = await client.from("staff_profiles").select("id").limit(0);
    if (error) throw new Error("Database access unavailable");
  });
  const data = await atStage("invite_generation", async () => {
    const { data, error } = await client.auth.admin.generateLink({
      type: "invite",
      email,
    });
    if (error || !data?.user?.id || !data.properties?.hashed_token)
      throw new Error("Invite unavailable");
    return data;
  });
  await atStage("staff_profile", async () => {
    const { error } = await client
      .from("staff_profiles")
      .insert({ id: data.user.id, role, active: true });
    if (error) throw new Error("Staff profile unavailable");
  });
  return { id: data.user.id, tokenHash: data.properties.hashed_token };
}
