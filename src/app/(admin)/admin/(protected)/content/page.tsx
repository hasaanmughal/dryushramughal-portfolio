import { staffForPage } from "../../../../../features/auth/server";
import {
  contentDefinitions,
  contentResourceNames,
} from "../../../../../features/content/definitions";
export default async function ContentIndex() {
  await staffForPage(["doctor"]);
  return (
    <main>
      <h1>Public content</h1>
      <p>Create drafts, review verified facts, then publish when ready.</p>
      <ul>
        {contentResourceNames.map((resource) => (
          <li key={resource}>
            <a href={`/admin/content/${resource}`}>
              {contentDefinitions[resource].title}
            </a>
          </li>
        ))}
        <li>
          <a href="/admin/media">Public professional images</a>
        </li>
      </ul>
      <a href="/admin">Staff dashboard</a>
    </main>
  );
}
