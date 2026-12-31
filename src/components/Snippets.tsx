// src/components/Snippets.tsx
import Link from "next/link";
import { formatDate } from "@/actions/posts";
import { ContentCard } from "@/components/ContentCard";
import type { Dictionary } from "@/i18n";

interface SnippetsProps {
  snippets: Array<{
    slug: string;
    metadata: {
      title: string;
      publishedAt: string;
      updatedAt?: string;
      summary: string;
      category?: string;
      tags?: string[];
    };
  }>;
  category?: string;
  tag?: string;
  locale?: string;
  dict?: Dictionary["snippets"];
}

export default function Snippets({
  snippets,
  category,
  tag,
  locale = "pt",
  dict,
}: SnippetsProps) {
  // Filtrar por categoria e tag se especificados
  let filteredSnippets = snippets;

  if (category) {
    filteredSnippets = filteredSnippets.filter(
      (snippet) => snippet.metadata.category === category,
    );
  }

  if (tag) {
    filteredSnippets = filteredSnippets.filter((snippet) =>
      snippet.metadata.tags?.includes(tag),
    );
  }

  return (
    <div className="space-y-4">
      {filteredSnippets.map((snippet) => (
        <ContentCard
          key={snippet.slug}
          basePath="/snippets"
          slug={snippet.slug}
          metadata={snippet.metadata}
          date={formatDate(snippet.metadata.publishedAt, false, locale)}
          locale={locale}
        />
      ))}

      {filteredSnippets.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted">
            {dict?.noSnippetsFound ?? "Nenhum snippet encontrado"}
            {(category || tag) && (
              <>
                {" "}
                para {category && <strong>{category}</strong>}
                {tag && <strong>#{tag}</strong>}
              </>
            )}
          </p>
          {(category || tag) && (
            <Link
              href="/snippets"
              className="text-sm text-accent hover:text-accent-hover mt-2 inline-block"
            >
              {dict?.seeAllSnippets ?? "Ver todos os snippets →"}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
