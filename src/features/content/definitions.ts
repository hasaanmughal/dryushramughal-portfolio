import type { ContentResource } from "./model";
export type Field = {
  key: string;
  label: string;
  kind:
    | "text"
    | "textarea"
    | "email"
    | "tel"
    | "url"
    | "number"
    | "checkbox"
    | "date"
    | "datetime-local"
    | "select"
    | "media";
  required?: boolean;
  nullable?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  options?: string[];
  initial?: string | number | boolean;
};
type Definition = {
  title: string;
  singular: string;
  primary: string;
  fields: Field[];
  help: string;
};
const published: Field = {
  key: "published",
  label: "Published",
  kind: "checkbox",
  initial: false,
};
const sort: Field = {
  key: "sort_order",
  label: "Display order",
  kind: "number",
  min: 0,
  max: 10000,
  initial: 0,
  required: true,
};
const text = (
  key: string,
  label: string,
  maxLength: number,
  required = true,
): Field => ({
  key,
  label,
  kind: "text",
  maxLength,
  required,
  nullable: !required,
});
const area = (key: string, label: string, maxLength: number): Field => ({
  key,
  label,
  kind: "textarea",
  maxLength,
});
export const contentDefinitions: Record<ContentResource, Definition> = {
  profile: {
    title: "Doctor profile",
    singular: "Profile",
    primary: "display_name",
    help: "Enter verified professional facts only. Unpublished profiles and their qualifications/experience stay private.",
    fields: [
      text("display_name", "Public display name", 160),
      area("biography", "Biography", 20000),
      area("credentials", "Professional credentials", 2000),
      {
        key: "public_email",
        label: "Public email",
        kind: "email",
        nullable: true,
        maxLength: 254,
      },
      { ...text("public_phone", "Public phone", 32, false), kind: "tel" },
      {
        key: "image_path",
        label: "Public profile photo",
        kind: "media",
        nullable: true,
      },
      published,
    ],
  },
  qualifications: {
    title: "Qualifications",
    singular: "Qualification",
    primary: "degree",
    help: "Create the doctor profile first. Add verified degrees and institutions; publish each entry when ready.",
    fields: [
      text("degree", "Degree or qualification", 300),
      text("institution", "Institution", 300),
      { key: "awarded_on", label: "Award date", kind: "date", nullable: true },
      sort,
      published,
    ],
  },
  experiences: {
    title: "Experience",
    singular: "Experience entry",
    primary: "position",
    help: "Create the doctor profile first. Leave the end date empty for an ongoing position.",
    fields: [
      text("position", "Position", 300),
      text("affiliation", "Institution or affiliation", 300),
      { key: "started_on", label: "Start date", kind: "date", required: true },
      { key: "ended_on", label: "End date", kind: "date", nullable: true },
      sort,
      published,
    ],
  },
  clinics: {
    title: "Clinics",
    singular: "Clinic",
    primary: "name",
    help: "A clinic appears publicly only when both active and published. Scheduling rules are managed in Phase 4.",
    fields: [
      text("name", "Clinic name", 200),
      { ...area("address", "Address", 1000), required: true },
      { ...text("timezone", "Clinic timezone", 100), initial: "Asia/Karachi" },
      { ...text("public_phone", "Public phone", 32, false), kind: "tel" },
      {
        ...text("map_url", "HTTPS directions or map link", 2000, false),
        kind: "url",
      },
      {
        key: "active",
        label: "Active clinic",
        kind: "checkbox",
        initial: false,
      },
      published,
    ],
  },
  services: {
    title: "Services",
    singular: "Service",
    primary: "name",
    help: "Fees are whole PKR amounts. Leave the fee empty when it should not be displayed. Booking is not available yet.",
    fields: [
      text("name", "Service name", 200),
      area("description", "Description", 5000),
      {
        key: "duration_minutes",
        label: "Duration in minutes",
        kind: "number",
        min: 5,
        max: 480,
        required: true,
        initial: 30,
      },
      {
        key: "fee_pkr",
        label: "Fee in PKR (optional)",
        kind: "number",
        min: 0,
        max: 2147483647,
        nullable: true,
      },
      published,
    ],
  },
  articles: {
    title: "Articles",
    singular: "Article",
    primary: "title",
    help: "Plain text only; HTML is displayed as text. Published articles appear on or after the publication time.",
    fields: [
      text("title", "Title", 300),
      text("slug", "URL slug (lowercase words separated by hyphens)", 160),
      area("body", "Article text", 100000),
      text("seo_title", "Search title", 160, false),
      text("seo_description", "Search description", 500, false),
      {
        key: "published_at",
        label: "Publication time (your browser timezone)",
        kind: "datetime-local",
        nullable: true,
      },
      published,
    ],
  },
  publications: {
    title: "Research publications",
    singular: "Publication",
    primary: "title",
    help: "Use verified titles, citations and HTTPS source links.",
    fields: [
      text("title", "Title", 500),
      { ...area("citation", "Citation", 2000), required: true },
      {
        ...text("external_url", "HTTPS publication link", 2000, false),
        kind: "url",
      },
      published,
    ],
  },
  testimonials: {
    title: "Testimonials",
    singular: "Testimonial",
    primary: "display_name",
    help: "Only approved, consented testimonials can be published. Store public display text only; keep private consent evidence outside this CMS.",
    fields: [
      text("display_name", "Consented public display name", 160),
      { ...area("body", "Public testimonial text", 2000), required: true },
      {
        key: "consent_granted",
        label: "Consent obtained for this public display",
        kind: "checkbox",
        initial: false,
      },
      {
        key: "moderation_status",
        label: "Moderation status",
        kind: "select",
        options: ["pending", "approved", "rejected"],
        initial: "pending",
      },
      published,
    ],
  },
};
export const contentResourceNames = Object.keys(
  contentDefinitions,
) as ContentResource[];
