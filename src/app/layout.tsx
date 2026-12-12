import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Doctor portfolio",
  description: "Professional website under development.",
  icons: {
    icon: { url: "/images/hero%20img.png?v=1", type: "image/png" },
    shortcut: "/images/hero%20img.png?v=1",
  },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
