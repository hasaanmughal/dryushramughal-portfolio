import type { ReactNode } from "react";
import { staffForPage } from "../../../../features/auth/server";

export default async function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  await staffForPage();
  return children;
}
