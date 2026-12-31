// src/components/Posts.tsx
import Link from "next/link";
import { formatDate, getPosts } from "@/actions/posts";
import { ContentCard } from "@/components/ContentCard";
import type { Dictionary } from "@/i18n";

interface PostsProps {
  category?: string;
  tag?: string;
  limit?: number;
  locale?: string;
  dict?: Dictionary["posts"];
}

export default function Posts({
  category,
  tag,
  limit,
  locale = "pt",
  dict,
}: PostsProps) {
  let allBlogs = getPosts(locale);

  // Aplicar filtros
  if (category) {
    allBlogs = allBlogs.filter((post) => post.metadata.category === category);
  }

  if (tag) {
    allBlogs = allBlogs.filter((post) => post.metadata.tags?.includes(tag));
  }

  // Aplicar limite se especificado
  if (limit) {
    allBlogs = allBlogs.slice(0, limit);
  }

  // Agrupar posts por ano
  const postsByYear = allBlogs.reduce(
    (acc, post) => {
      const year = new Date(post.metadata.publishedAt).getFullYear();
      if (!acc[year]) {
        acc[year] = [];
      }
      acc[year].push(post);
      return acc;
    },
    {} as Record<number, typeof allBlogs>,
  );

  // Ordenar anos em ordem decrescente
  const years = Object.keys(postsByYear)
    .map(Number)
    .sort((a, b) => b - a);

  if (allBlogs.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted">
          {dict?.noPostsFound ?? "Nenhum post encontrado"}
          {(category || tag) && (
            <>
              {" "}
              {dict?.noPostsFor ?? "para"}{" "}
              {category && <strong>{category}</strong>}
              {tag && <strong>#{tag}</strong>}
            </>
          )}
        </p>
        {(category || tag) && (
          <Link
            href="/posts"
            className="text-sm text-accent hover:text-accent-hover mt-2 inline-block"
          >
            {dict?.seeAllPosts ?? "Ver todos os posts →"}
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {years.map((year) => (
        <div key={year} className="space-y-6">
          {/* Ano */}
          <h2 className="text-4xl font-bold text-foreground tracking-tight">
            {year}
          </h2>

          {/* Posts do ano */}
          <div className="space-y-4 border-l-2 border-border pl-6 ml-2">
            {postsByYear[year].map((post) => (
              <div key={post.slug} className="group relative">
                {/* Ponto na linha do tempo */}
                <div className="absolute -left-7.75 top-6 w-3 h-3 rounded-full bg-muted group-hover:bg-accent transition-colors" />

                <ContentCard
                  basePath="/posts"
                  slug={post.slug}
                  metadata={post.metadata}
                  date={formatDate(post.metadata.publishedAt, false, locale)}
                  locale={locale}
                  headingLevel="h3"
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
