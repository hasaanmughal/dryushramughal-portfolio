import { notFound } from "next/navigation";
import { staffForPage } from "../../../../../../../../features/auth/server";
import { contentDefinitions } from "../../../../../../../../features/content/definitions";
import {
  resourceName,
  recordId,
} from "../../../../../../../../features/content/model";
import { ContentPreview } from "../../../../../../../../features/content/components/content-preview";
export default async function PreviewPage({
  params,
}: {
  params: Promise<{ resource: string; id: string }>;
}) {
  await staffForPage(["doctor"]);
  const input = await params;
  if (
    !Object.hasOwn(contentDefinitions, input.resource) ||
    !recordId.safeParse(input.id).success
  )
    notFound();
  const resource = resourceName(input.resource);
  return (
    <main>
      <span className="eyebrow">Review before sharing</span>
      <h1>{contentDefinitions[resource].singular} preview</h1>
      <p>Read the saved content in a quiet space before returning to edit.</p>
      <ContentPreview resource={resource} id={input.id} />
    </main>
  );
}
