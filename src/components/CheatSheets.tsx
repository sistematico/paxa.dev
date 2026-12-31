import Link from "next/link";
import { formatDate } from "@/actions/posts";
import { ContentCard } from "@/components/ContentCard";
import type { Dictionary } from "@/i18n";

interface CheatSheetsProps {
  cheatsheets: Array<{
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
  dict?: Dictionary["cheatsheets"];
}

export default function CheatSheets({
  cheatsheets,
  category,
  tag,
  locale = "pt",
  dict,
}: CheatSheetsProps) {
  let filteredCheatSheets = cheatsheets;

  if (category) {
    filteredCheatSheets = filteredCheatSheets.filter(
      (cheatsheet) => cheatsheet.metadata.category === category,
    );
  }

  if (tag) {
    filteredCheatSheets = filteredCheatSheets.filter((cheatsheet) =>
      cheatsheet.metadata.tags?.includes(tag),
    );
  }

  return (
    <div className="space-y-4">
      {filteredCheatSheets.map((cheatsheet) => (
        <ContentCard
          key={cheatsheet.slug}
          basePath="/cheatsheets"
          slug={cheatsheet.slug}
          metadata={cheatsheet.metadata}
          date={formatDate(cheatsheet.metadata.publishedAt, false, locale)}
          locale={locale}
        />
      ))}

      {filteredCheatSheets.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted">
            {dict?.noCheatSheetsFound ?? "Nenhum cheatsheet encontrado"}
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
              href="/cheatsheets"
              className="text-sm text-accent hover:text-accent-hover mt-2 inline-block"
            >
              {dict?.seeAllCheatSheets ?? "Ver todos os cheatsheets →"}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
