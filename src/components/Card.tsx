import Link from "next/link";

/*
 * Shared building blocks for every listing card.
 * The `!` modifiers are needed because the h2/p rules in globals.css are
 * unlayered and would otherwise override the utilities.
 */

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article
      className={`group relative flex flex-col gap-3 rounded-lg border border-border/30 bg-background-alt p-5 hover:border-accent/40 focus-within:border-accent/40 transition-colors ${className}`}
    >
      {children}
    </article>
  );
}

/** With `href`, the link area covers the whole card. */
export function CardTitle({
  children,
  href,
  external,
  as: Heading = "h2",
}: {
  children: React.ReactNode;
  href?: string;
  external?: boolean;
  as?: "h2" | "h3";
}) {
  const linkClass = "after:absolute after:inset-0 after:rounded-lg";

  return (
    <Heading className="text-lg! font-semibold! leading-snug! mb-0! tracking-tight text-foreground group-hover:text-accent transition-colors">
      {href && external && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {children}
        </a>
      )}
      {href && !external && (
        <Link href={href} className={linkClass}>
          {children}
        </Link>
      )}
      {!href && children}
    </Heading>
  );
}

export function CardDescription({ children }: { children?: React.ReactNode }) {
  if (!children) return null;

  return (
    <p className="text-sm leading-relaxed mb-0! text-nav-link">{children}</p>
  );
}

export function CardBadge({
  children,
  href,
}: {
  children: React.ReactNode;
  href?: string;
}) {
  const badgeClass = "px-2 py-0.5 bg-surface text-foreground text-xs rounded";

  return href ? (
    <Link
      href={href}
      className={`${badgeClass} relative z-10 hover:bg-surface-alt hover:text-accent transition-colors`}
    >
      {children}
    </Link>
  ) : (
    <span className={badgeClass}>{children}</span>
  );
}

/** Bottom row, aligned across cards of the same grid row. */
export function CardFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-1">
      {children}
    </div>
  );
}

export function CardTags({
  tags,
  basePath,
}: {
  tags?: string[];
  basePath: string;
}) {
  return tags?.map((tag) => (
    <Link
      key={tag}
      href={`${basePath}?tag=${encodeURIComponent(tag)}`}
      className="relative z-10 text-xs text-muted hover:text-accent transition-colors"
    >
      #{tag}
    </Link>
  ));
}

/** Card for MDX content: posts, snippets and cheatsheets. */
export function ContentCard({
  basePath,
  slug,
  metadata,
  date,
  headingLevel,
}: {
  basePath: string;
  slug: string;
  metadata: {
    title: string;
    publishedAt: string;
    summary?: string;
    category?: string;
    tags?: string[];
  };
  date: string;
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
