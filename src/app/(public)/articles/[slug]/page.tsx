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
    <main id="main-content" className="container page-main">
      <article className="article-layout">
        <Link className="back-link" href="/blog">
          All articles
        </Link>
        <span className="eyebrow">Notes & perspectives</span>
        <h1>{String(article.title)}</h1>
        <p className="article-meta">
          Published{" "}
          {new Intl.DateTimeFormat("en-PK", {
            dateStyle: "long",
            timeZone: "Asia/Karachi",
          }).format(new Date(String(article.published_at)))}
        </p>
        <p className="article-body">{String(article.body)}</p>
        <p className="notice page-section">
          This article provides general information and does not replace advice
          from your treating clinician.
        </p>
      </article>
    </main>
  );
}
