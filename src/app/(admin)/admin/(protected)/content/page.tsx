import { staffForPage } from "../../../../../features/auth/server";
import Link from "next/link";
import { Icon } from "../../../../../components/site/icon";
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
      <div className="cms-area-grid">
        {contentResourceNames.map((resource) => (
          <Link key={resource} href={`/admin/content/${resource}`}>
            <span className="eyebrow">Content area</span>
            <h2>{contentDefinitions[resource].title}</h2>
            <p>{contentDefinitions[resource].help}</p>
            <Icon />
          </Link>
        ))}
        <Link href="/admin/media">
          <span className="eyebrow">Image library</span>
          <h2>Professional images</h2>
          <p>
            Approved public assets only. Manage your profile photo and library.
          </p>
          <Icon />
        </Link>
      </div>
    </main>
  );
}
