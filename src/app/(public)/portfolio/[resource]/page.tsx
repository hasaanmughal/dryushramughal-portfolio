import { notFound } from "next/navigation";
import Link from "next/link";
import { resourceName, pagination } from "../../../../features/content/model";
import { contentDefinitions } from "../../../../features/content/definitions";
import {
  PublicContentSection,
  PublicUnavailable,
  publishedContent,
} from "../../../../features/content/public";
export const dynamic = "force-dynamic";
export default async function PortfolioPage({
  params,
  searchParams,
}: {
  params: Promise<{ resource: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const input = (await params).resource;
  if (!Object.hasOwn(contentDefinitions, input)) notFound();
  const resource = resourceName(input);
  const query = new URL("https://example.invalid");
  const suppliedPage = (await searchParams).page;
  if (suppliedPage) query.searchParams.set("page", suppliedPage);
  let page;
  try {
    page = pagination(query).page;
  } catch {
    notFound();
  }
  let result;
  try {
    result = await publishedContent(resource, page);
  } catch {
    return <PublicUnavailable />;
  }
  return (
    <main id="main-content" className="container page-main">
      <Link className="back-link" href="/">
        Back to the portfolio
      </Link>
      <div className="page-intro">
        <span className="eyebrow">Professional portfolio</span>
        <h1>{contentDefinitions[resource].title}</h1>
      </div>
      <PublicContentSection resource={resource} items={result.items} />
      <p className="pagination" aria-label="Page navigation">
        {page > 0 && <a href={`?page=${page - 1}`}>Previous</a>}{" "}
        <span>Page {page + 1}</span>
        {result.hasMore && <a href={`?page=${page + 1}`}>Next</a>}
      </p>
    </main>
  );
}
