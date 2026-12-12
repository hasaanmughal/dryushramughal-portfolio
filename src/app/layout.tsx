import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dr Yushra Mughal",
  description: "Professional website under development.",
  icons: {
    icon: {
      url: "/images/thepersonbehindthecare%20img.jpg?v=2",
      type: "image/jpeg",
    },
    shortcut: "/images/thepersonbehindthecare%20img.jpg?v=2",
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
