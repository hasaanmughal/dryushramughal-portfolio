"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function AuthForm({ invite = false }: { invite?: boolean }) {
  const tokenHash = useRef("");
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => {
    if (!invite) return;
    // The invitation is a fragment, never an HTTP query parameter or analytics URL.
    const token =
      new URLSearchParams(window.location.hash.slice(1)).get("token_hash") ??
      "";
    window.history.replaceState(null, "", window.location.pathname);
    if (token) tokenHash.current = token;
  }, [invite]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(
        `/api/v1/auth/${invite ? "accept-invite" : "login"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(
            invite
              ? { tokenHash: tokenHash.current, password: form.get("password") }
              : { email: form.get("email"), password: form.get("password") },
          ),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error?.message ?? "Unable to sign in. Try again.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setMessage("Staff access is temporarily unavailable. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit}>
      {!invite && (
        <p>
          <label htmlFor="email">Staff email</label>
          <br />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            maxLength={254}
            required
          />
        </p>
      )}
      <p>
        <label htmlFor="password">
          {invite ? "Choose a password (12–128 characters)" : "Password"}
        </label>
        <br />
        <input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete={invite ? "new-password" : "current-password"}
          minLength={invite ? 12 : 1}
          maxLength={128}
          required
        />
      </p>
      <button
        className="password-toggle"
        type="button"
        aria-controls="password"
        aria-pressed={showPassword}
        onClick={() => setShowPassword(!showPassword)}
      >
        {showPassword ? "Hide password" : "Show password"}
      </button>
      {invite && (
        <p>
          Open the invitation provided by the site owner. If it has expired,
          request a new one.
        </p>
      )}
      <button type="submit" disabled={pending}>
        {pending ? "Please wait…" : invite ? "Accept invitation" : "Sign in"}
      </button>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
