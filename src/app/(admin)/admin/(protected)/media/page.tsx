import Link from "next/link";
import { staffForPage } from "../../../../../features/auth/server";
import { MediaLibrary } from "../../../../../features/content/components/media-library";
export default async function MediaPage() {
  await staffForPage(["doctor"]);
  return (
    <main>
      <h1>Public professional images</h1>
      <Link href="/admin/content">Content management</Link>
      <MediaLibrary />
    </main>
  );
}
