import type { ReactNode } from "react";
import { SiteHeader } from "../../components/site/header";
import { SiteFooter } from "../../components/site/footer";
import { siteProfile, recordText } from "../../features/content/site-data";

export const dynamic = "force-dynamic";
export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const name =
    recordText(await siteProfile(), "display_name") || "Doctor portfolio";
  return (
    <div className="public-site">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader name={name} />
      {children}
      <SiteFooter name={name} />
    </div>
  );
}
