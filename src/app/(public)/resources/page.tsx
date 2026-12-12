import Link from "next/link";
import { PageIntro } from "../../../components/site/sections";
import { Icon } from "../../../components/site/icon";
const links = [
  {
    href: "/blog",
    title: "Blog & insights",
    description: "Published articles and professional perspectives.",
    icon: "book" as const,
  },
  {
    href: "/case-studies",
    title: "Case studies & learning",
    description:
      "A place for approved educational cases, with related research clearly labelled.",
    icon: "shield" as const,
  },
  {
    href: "/publications",
    title: "Research publications",
    description: "Verified citations and links to original sources.",
    icon: "book" as const,
  },
  {
    href: "/clinics",
    title: "Clinic locations",
    description: "Find directions and published clinic contact details.",
    icon: "pin" as const,
  },
  {
    href: "/testimonials",
    title: "Patient perspectives",
    description:
      "Feedback shared with consent and approved for public display.",
    icon: "heart" as const,
  },
  {
    href: "/faq",
    title: "Common questions",
    description:
      "A little clarity about using this website and planning your next step.",
    icon: "plus" as const,
  },
];
export default function ResourcesPage() {
  return (
    <main id="main-content" className="container page-main">
      <PageIntro
        label="Find what you need"
        title="A little guidance, all together."
      >
        Explore the portfolio, read published work and find practical
        information.
      </PageIntro>
      <div className="resource-grid">
        {links.map((item) => (
          <Link className="resource-card" href={item.href} key={item.href}>
            <span className="icon-tile">
              <Icon name={item.icon} />
            </span>
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            <span className="text-link">
              Explore
              <Icon />
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
