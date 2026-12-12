import {
  contentDefinitions,
  contentResourceNames,
} from "../../features/content/definitions";
import {
  PublicContentSection,
  PublicRecord,
  PublicUnavailable,
  publishedContent,
} from "../../features/content/public";

export const dynamic = "force-dynamic";
export default async function HomePage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL)
    return (
      <main>
        <h1>Doctor portfolio</h1>
        <p>
          This website is under development. Appointment requests are not yet
          available.
        </p>
      </main>
    );
  let sections;
  try {
    sections = await Promise.all(
      contentResourceNames.map(async (resource) => ({
        resource,
        ...(await publishedContent(
          resource,
          0,
          resource === "profile" ? 1 : 5,
        )),
      })),
    );
  } catch {
    return <PublicUnavailable />;
  }
  const profile = sections.find((section) => section.resource === "profile")
    ?.items[0];
  return (
    <main>
      <h1>Doctor portfolio</h1>
      {profile ? (
        <PublicRecord resource="profile" row={profile} />
      ) : (
        <p>The professional profile will be available once published.</p>
      )}
      <nav aria-label="Public portfolio">
        <ul>
          {contentResourceNames
            .filter((resource) => resource !== "profile")
            .map((resource) => (
              <li key={resource}>
                <a href={`/portfolio/${resource}`}>
                  {contentDefinitions[resource].title}
                </a>
              </li>
            ))}
        </ul>
      </nav>
      {sections
        .filter(
          (section) =>
            section.resource !== "profile" && section.items.length > 0,
        )
        .map((section) => (
          <section key={section.resource}>
            <PublicContentSection
              resource={section.resource}
              items={section.items}
            />
            <a href={`/portfolio/${section.resource}`}>
              View all{" "}
              {contentDefinitions[section.resource].title.toLowerCase()}
            </a>
          </section>
        ))}
      <p>Appointment requests are not yet available.</p>
    </main>
  );
}
