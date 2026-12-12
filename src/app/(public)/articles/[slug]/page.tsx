import { notFound } from "next/navigation";
import Link from "next/link";
import { createPublicClient } from "../../../../lib/supabase/public";
import { contentRepository } from "../../../../features/content/repository";
import { PublicUnavailable } from "../../../../features/content/public";
export const dynamic = "force-dynamic";
export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 160) notFound();
  let article;
  try {
    article = await contentRepository(createPublicClient()).article(slug);
  } catch {
    return <PublicUnavailable />;
  }
  if (!article) notFound();
  return (
    <main>
      <Link href="/portfolio/articles">All articles</Link>
      <article>
        <h1>{String(article.title)}</h1>
        <p style={{ whiteSpace: "pre-wrap" }}>{String(article.body)}</p>
      </article>
    </main>
  );
}
