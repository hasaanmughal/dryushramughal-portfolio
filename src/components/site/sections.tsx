import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { ContentRecord } from "../../features/content/model";
import { recordText, profilePhoto } from "../../features/content/site-data";
import { Icon } from "./icon";

export function SectionHeading({
  label,
  title,
  href,
  link = "Explore more",
  description,
}: {
  label?: string;
  title: string;
  href?: string;
  link?: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        {label && <span className="eyebrow">{label}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {href && (
        <Link className="button" href={href}>
          {link}
          <Icon />
        </Link>
      )}
    </div>
  );
}
export function EmptyState({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="icon-tile">
        <Icon name="plus" />
      </span>
      <div>
        <h3>{title}</h3>
        <p>{children}</p>
      </div>
    </div>
  );
}
export function PageIntro({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{label}</span>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
export function Portrait({
  profile,
  className = "",
}: {
  profile: ContentRecord | null;
  className?: string;
}) {
  const photo = profilePhoto(profile);
  return (
    <div className={`portrait ${photo ? "has-photo" : ""} ${className}`}>
      <Image
        src={photo || "/images/care-illustration.svg"}
        alt={
          photo
            ? `${recordText(profile, "display_name")} — professional portrait`
            : ""
        }
        width={800}
        height={900}
        priority={className === "hero-portrait"}
        unoptimized
      />
    </div>
  );
}
export function ServiceCard({
  row,
  index = 0,
}: {
  row: ContentRecord;
  index?: number;
}) {
  return (
    <article className="service-card">
      <div className={`service-art art-${index % 3}`} aria-hidden="true">
        <span className="art-orbit" />
        <Icon
          name={index % 3 === 0 ? "heart" : index % 3 === 1 ? "shield" : "plus"}
        />
      </div>
      <div className="service-card-body">
        <span className="eyebrow">
          {Number(row.duration_minutes)} minute consultation
        </span>
        <h3>{recordText(row, "name")}</h3>
        <p>
          {recordText(row, "description") ||
            "Contact the clinic for information about this service."}
        </p>
        <Link className="card-link" href={`/services/${row.id}`}>
          Consultation details
          <span>
            <Icon />
          </span>
        </Link>
      </div>
    </article>
  );
}
export function FeeCard({
  row,
  featured = false,
}: {
  row: ContentRecord;
  featured?: boolean;
}) {
  return (
    <article className={`fee-card ${featured ? "featured" : ""}`}>
      <span className="eyebrow">Consultation</span>
      <h3>{recordText(row, "name")}</h3>
      <p className="price">
        <span>PKR</span> {Number(row.fee_pkr).toLocaleString("en-PK")}
        <small>/ visit</small>
      </p>
      <p className="fee-description">
        {recordText(row, "description") ||
          "Contact the clinic for consultation details."}
      </p>
      <p className="fee-duration">
        <Icon name="clock" /> {Number(row.duration_minutes)} minutes
      </p>
      <Link
        className="card-link"
        href={`/contact?service=${encodeURIComponent(row.id)}`}
      >
        Contact the clinic
        <span>
          <Icon />
        </span>
      </Link>
    </article>
  );
}
export function ArticleCard({
  row,
  index = 0,
}: {
  row: ContentRecord;
  index?: number;
}) {
  return (
    <article className="article-card">
      <div className={`article-art art-${index % 3}`} aria-hidden="true">
        <Icon name="book" />
        <span>Insights & perspectives</span>
      </div>
      <div className="article-card-body">
        <span className="eyebrow">
          {new Intl.DateTimeFormat("en-PK", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Karachi",
          }).format(new Date(String(row.published_at)))}
        </span>
        <h3>
          <Link href={`/articles/${recordText(row, "slug")}`}>
            {recordText(row, "title")}
          </Link>
        </h3>
        <p>
          {recordText(row, "seo_description") ||
            recordText(row, "body").slice(0, 150)}
        </p>
        <Link
          className="text-link"
          href={`/articles/${recordText(row, "slug")}`}
        >
          Read article
          <Icon />
        </Link>
      </div>
    </article>
  );
}
export const faqItems = [
  [
    "How can I contact the clinic?",
    "Visit the contact page for published clinic locations, phone numbers and email details. Only details approved for public display appear on this website.",
  ],
  [
    "Can I book an appointment online?",
    "Online appointment requests are not yet available. Use the published clinic contact details to ask about visiting arrangements.",
  ],
  [
    "Where can I find consultation fees?",
    "Published fees are shown in Pakistani rupees on the services page. Where no fee is listed, please ask the clinic directly.",
  ],
  [
    "Should I send medical information here?",
    "Please do not send medical records or sensitive health information through this website. Contact the clinic directly for guidance on an appropriate communication channel.",
  ],
] as const;
export function FaqList() {
  return (
    <div className="faq-list">
      {faqItems.map(([question, answer], index) => (
        <details key={question} name="common-questions">
          <summary>
            {question}
            <Icon name="chevron" />
          </summary>
          <p>
            {index === 1 && process.env.APPOINTMENTS_ENABLED === "true"
              ? "Use the appointment requests page to select a clinic, service and available time. A request is not confirmed until staff review it."
              : answer}
          </p>
        </details>
      ))}
    </div>
  );
}
export function ClinicCard({ row }: { row: ContentRecord }) {
  return (
    <article className="clinic-card">
      <span className="icon-tile">
        <Icon name="pin" />
      </span>
      <h3>{recordText(row, "name")}</h3>
      <p className="preserve-text">{recordText(row, "address")}</p>
      {Boolean(row.public_phone) && (
        <a
          className="text-link"
          href={`tel:${recordText(row, "public_phone")}`}
        >
          <Icon name="phone" />
          {recordText(row, "public_phone")}
        </a>
      )}
      <small>Local timezone · {recordText(row, "timezone")}</small>
      {Boolean(row.map_url) && (
        <a
          className="text-link"
          href={recordText(row, "map_url")}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open directions
          <Icon />
        </a>
      )}
    </article>
  );
}
