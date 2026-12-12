"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "./icon";

const links = [
  ["/", "Home"],
  ["/about", "About"],
  ["/#book", "Book"],
  ["/services", "Services"],
  ["/case-studies", "Case Studies"],
  ["/resources", "Explore"],
] as const;
export function SiteHeader({ name }: { name: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <Link
        className="wordmark"
        href="/"
        scroll
        onClick={() => {
          setOpen(false);
          if (pathname === "/")
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                .matches
                ? "instant"
                : "smooth",
            });
        }}
      >
        {name}
      </Link>
      <button
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="main-navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <nav
        id="main-navigation"
        className={open ? "main-nav is-open" : "main-nav"}
        aria-label="Main navigation"
      >
        {links.map(([href, label]) =>
          href.includes("#") ? (
            <a
              key={href}
              href={pathname === "/" ? "#book" : href}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ) : (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ),
        )}
        <Link
          className="button button-outline nav-contact"
          href="/contact"
          onClick={() => setOpen(false)}
        >
          Contact me <Icon />
        </Link>
      </nav>
    </header>
  );
}
