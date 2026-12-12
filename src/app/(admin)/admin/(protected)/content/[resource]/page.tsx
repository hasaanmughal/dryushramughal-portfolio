import { notFound } from "next/navigation";
import Link from "next/link";
import { staffForPage } from "../../../../../../features/auth/server";
import { contentDefinitions } from "../../../../../../features/content/definitions";
import { resourceName } from "../../../../../../features/content/model";
import { ContentEditor } from "../../../../../../features/content/components/content-editor";
export default async function ContentPage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  await staffForPage(["doctor"]);
  const input = (await params).resource;
  if (!Object.hasOwn(contentDefinitions, input)) notFound();
  const resource = resourceName(input);
  return (
    <main>
      <h1>{contentDefinitions[resource].title}</h1>
      <p>
        <Link href="/admin/content">All content areas</Link>
      </p>
      <ContentEditor key={resource} resource={resource} />
    </main>
  );
}
