"use client";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: Record<string, unknown>,
      ) => string;
      remove: (id: string) => void;
    };
  }
}
export function TurnstileWidget({
  siteKey,
  onToken,
  revision,
}: {
  siteKey: string;
  onToken: (token: string) => void;
  revision: number;
}) {
  const element = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ready || !element.current || !window.turnstile) return;
    const id = window.turnstile.render(element.current, {
      sitekey: siteKey,
      action: "appointment",
      callback: onToken,
      "expired-callback": () => onToken(""),
      "error-callback": () => onToken(""),
    });
    return () => window.turnstile?.remove(id);
  }, [ready, siteKey, onToken, revision]);
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setReady(true)}
        strategy="afterInteractive"
      />
      <div ref={element} />
      <noscript>JavaScript is required for the security check.</noscript>
    </>
  );
}
