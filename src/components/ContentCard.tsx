import {
  Card,
  CardBadge,
  CardDescription,
  CardFooter,
  CardTags,
  CardTitle,
} from "@/components/Card";
import EditedAt from "@/components/EditedAt";

/** Card for MDX content: posts, snippets and cheatsheets. */
export function ContentCard({
  basePath,
  slug,
  metadata,
  date,
  locale,
  headingLevel,
}: {
  basePath: string;
  slug: string;
  metadata: {
    title: string;
    publishedAt: string;
    updatedAt?: string;
    summary?: string;
    category?: string;
    tags?: string[];
  };
  date: string;
  locale?: string;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <time
          dateTime={metadata.publishedAt}
          className="text-muted tabular-nums"
        >
          {date}
        </time>
        <EditedAt
          publishedAt={metadata.publishedAt}
          updatedAt={metadata.updatedAt}
          locale={locale}
        />
        {metadata.category && (
          <>
            <span className="text-border">•</span>
            <CardBadge>{metadata.category}</CardBadge>
          </>
        )}
      </div>

      <CardTitle href={`${basePath}/${slug}`} as={headingLevel}>
        {metadata.title}
      </CardTitle>

      <CardDescription>{metadata.summary}</CardDescription>

      {metadata.tags && metadata.tags.length > 0 && (
        <CardFooter>
          <CardTags tags={metadata.tags} basePath={basePath} />
        </CardFooter>
      )}
    </Card>
  );
}
