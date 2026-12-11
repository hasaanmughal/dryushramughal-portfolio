"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <>
      <button
        disabled={pending}
        onClick={async () => {
          setPending(true);
          try {
            const response = await fetch("/api/v1/auth/logout", {
              method: "POST",
              credentials: "same-origin",
            });
            if (response.ok) {
              router.replace("/admin/login");
              router.refresh();
              return;
            }
            setMessage("Unable to fully end the session. Try again.");
          } catch {
            setMessage(
              "Unable to sign out. Check your connection and try again.",
            );
          } finally {
            setPending(false);
          }
        }}
      >
        Sign out
      </button>
      <p role="status">{message}</p>
    </>
  );
}
