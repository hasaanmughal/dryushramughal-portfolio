import Link from "next/link";
import type { ContentRecord } from "../../features/content/model";
import { recordText } from "../../features/content/site-data";
import { Icon } from "./icon";
export function PublicationCard({
  row,
  index = 0,
}: {
  row: ContentRecord;
  index?: number;
}) {
  return (
    <article className="research-card">
      <div className={`research-art art-${index % 3}`} aria-hidden="true">
        <Icon name="book" />
        <span>
          Research
          <br />& perspectives
        </span>
      </div>
      <div className="research-card-copy">
        <span className="eyebrow">Research publication</span>
        <h3>
          <Link href={`/publications/${row.id}`}>
            {recordText(row, "title")}
          </Link>
        </h3>
        <p>{recordText(row, "citation")}</p>
        <Link className="card-link" href={`/publications/${row.id}`}>
          Read publication details
          <span>
            <Icon />
          </span>
        </Link>
      </div>
    </article>
  );
}
