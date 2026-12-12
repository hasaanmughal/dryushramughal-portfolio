import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { StaffDatabase } from "../../types/database";
import { AuthFailure, type AuthGateway } from "./model";

type ProviderError = { status?: number; code?: string };
function rejectProvider(
  error: ProviderError,
  message = "Unable to sign in with these credentials.",
): never {
  if (error.status === 429)
    throw new AuthFailure(
      "RATE_LIMITED",
      429,
      "Too many attempts. Try again later.",
    );
  if (!error.status || error.status >= 500)
    throw new AuthFailure(
      "SERVICE_UNAVAILABLE",
      503,
      "Staff access is temporarily unavailable.",
    );
  throw new AuthFailure("UNAUTHORIZED", 401, message);
}

export function createAuthGateway(
  client: SupabaseClient<StaffDatabase>,
): AuthGateway {
  return {
    async getUser() {
      const { data, error } = await client.auth.getUser();
      if (error) {
        if (
          error.name === "AuthSessionMissingError" ||
          error.status === 400 ||
          error.status === 401 ||
          error.status === 403
        )
          return null;
        rejectProvider(error);
      }
      return data.user ? { id: data.user.id } : null;
    },
    async readStaff(id) {
      const { data, error } = await client
        .from("staff_profiles")
        .select("id, role, active")
        .eq("id", id)
        .maybeSingle();
      if (error)
        throw new AuthFailure(
          "SERVICE_UNAVAILABLE",
          503,
          "Staff access is temporarily unavailable.",
        );
      return data;
    },
    async signIn(email, password) {
      const { error } = await client.auth.signInWithPassword({
        email,
        password,
      });
      if (error) rejectProvider(error);
    },
    async verifyInvite(tokenHash) {
      const { error } = await client.auth.verifyOtp({
        token_hash: tokenHash,
        type: "invite",
      });
      if (error)
        rejectProvider(
          error,
          "The invitation is invalid or expired. Request a new invitation.",
        );
    },
    async updatePassword(password) {
      const { error } = await client.auth.updateUser({ password });
      if (error)
        rejectProvider(
          error,
          "Unable to set the password. Request a new invitation.",
        );
    },
    async signOut() {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) rejectProvider(error, "Unable to end the session. Try again.");
    },
  };
}
