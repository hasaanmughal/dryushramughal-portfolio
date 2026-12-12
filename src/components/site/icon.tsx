import type { SVGProps } from "react";

export function Icon({
  name = "arrow",
  ...props
}: SVGProps<SVGSVGElement> & {
  name?:
    | "arrow"
    | "heart"
    | "shield"
    | "pin"
    | "book"
    | "plus"
    | "clock"
    | "mail"
    | "phone"
    | "chevron";
}) {
  const paths = {
    arrow: "M5 19 19 5M5 5h14v14",
    heart:
      "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
    shield: "M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7l-9-4ZM8 12l3 3 5-6",
    pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM12 7v6M9 10h6",
    book: "M12 5v16M12 5C8 2 3 3 2 4v15c3-2 7-1 10 2 3-3 7-4 10-2V4c-3-2-7-1-10 1Z",
    plus: "M12 4v16M4 12h16",
    clock: "M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
    mail: "M3 5h18v14H3V5Zm0 1 9 7 9-7",
    phone: "M7 3H3c-1 10 8 19 18 18v-4l-5-2-2 2c-4-2-5-3-7-7l2-2-2-5Z",
    chevron: "m9 5 7 7-7 7",
  };
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Pulse({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 900 260"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 140h180l20-60 35 130 25-70h110L410 20l65 230 40-110h100l25-60 30 100 25-40h205"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
