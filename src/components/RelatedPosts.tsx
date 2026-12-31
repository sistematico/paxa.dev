import { formatDate, getRelatedPosts } from "@/actions/posts";
import { ContentCard } from "@/components/ContentCard";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

export default async function RelatedPosts({
  slug,
  locale = "pt",
}: {
  slug: string;
  locale?: Locale;
}) {
  const posts = getRelatedPosts(slug, locale);
  if (posts.length === 0) return null;

  const dict = await getDictionary(locale);

  return (
    <section
      aria-labelledby="related-posts"
      className="mt-12 pt-8 border-t border-border"
    >
      <h2 id="related-posts" className="text-xl font-semibold mb-4">
        {dict.posts.relatedPosts}
      </h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <ContentCard
            key={post.slug}
            basePath="/posts"
            slug={post.slug}
            metadata={post.metadata}
            date={formatDate(post.metadata.publishedAt, false, locale)}
            locale={locale}
            headingLevel="h3"
          />
        ))}
      </div>
    </section>
  );
}
