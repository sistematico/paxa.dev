import { notFound } from "next/navigation";
import { CustomMDX } from "@/components/mdx-components";
import Breadcrumb from "@/components/Breadcrumb";
import EditedAt from "@/components/EditedAt";
import PostViewCounter from "@/components/PostViewCounter";
import TableOfContents from "@/components/TableOfContents";
import { formatDate, getPosts } from "@/actions/posts";
import { extractHeadings } from "@/actions/headings";
import { baseUrl } from "@/sitemap";
import { ogImage } from "@/lib/og";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { locales, getBaseUrl } from "@/i18n/config";
import GiscusComments from "@/components/GiscusComments";
import RelatedPosts from "@/components/RelatedPosts";

export async function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of locales) {
    const posts = getPosts(locale);
    for (const post of posts) {
      params.push({ locale, slug: post.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const post = getPosts(locale).find((p) => p.slug === slug);
  if (!post) return;

  const {
    title,
    publishedAt: publishedTime,
    updatedAt: modifiedTime,
    summary: description,
    image,
  } = post.metadata;
  const previewImage = image ? { url: image } : ogImage;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime,
      modifiedTime,
      url: `${getBaseUrl(locale)}/posts/${post.slug}`,
      images: [previewImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [previewImage],
    },
  };
}

export default async function Post({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const post = getPosts(locale).find((p) => p.slug === slug);
  if (!post) notFound();

  const dict = await getDictionary(locale);
  const headings = extractHeadings(post.content);

  return (
    <section className="px-4 py-6">
      <Breadcrumb
        items={[
          { label: dict.posts.title, href: "/posts" },
          { label: post.metadata.title },
        ]}
        homeLabel={dict.breadcrumb.home}
        homeHref="/"
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.metadata.title,
            datePublished: post.metadata.publishedAt,
            dateModified: post.metadata.updatedAt ?? post.metadata.publishedAt,
            description: post.metadata.summary,
            image: post.metadata.image
              ? `${baseUrl}${post.metadata.image}`
              : ogImage.url,
            url: `${getBaseUrl(locale)}/posts/${post.slug}`,
            author: { "@type": "Person", name: "Paxá" },
          }),
        }}
      />
      <h1 className="title font-semibold text-2xl tracking-tighter">
        {post.metadata.title}
      </h1>
      <div className="flex justify-between items-center mt-2 mb-8 text-sm">
        <div className="flex flex-wrap items-center gap-3 text-muted">
          <time dateTime={post.metadata.publishedAt}>
            {formatDate(post.metadata.publishedAt, false, locale)}
          </time>
          <EditedAt
            publishedAt={post.metadata.publishedAt}
            updatedAt={post.metadata.updatedAt}
            locale={locale}
          />
        </div>
        <PostViewCounter slug={post.slug} />
      </div>
      <div className="lg:grid lg:grid-cols-[1fr_200px] lg:gap-10 lg:items-start">
        {headings.length > 0 && (
          <div className="lg:col-start-2 lg:row-start-1 lg:self-stretch lg:-mt-28">
            <TableOfContents headings={headings} title={dict.toc.title} />
          </div>
        )}
        <article className="prose min-w-0 lg:col-start-1 lg:row-start-1">
          <CustomMDX source={post.content} />
        </article>
      </div>
      <RelatedPosts slug={post.slug} locale={locale} />
      <GiscusComments />
    </section>
  );
}
