// src/components/Bookmarks.tsx
"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { Bookmark } from "@/actions/bookmarks";
import {
  Card,
  CardBadge,
  CardDescription,
  CardFooter,
  CardTags,
  CardTitle,
} from "@/components/Card";
import type { Dictionary } from "@/i18n";

interface BookmarksProps {
  bookmarks: Bookmark[];
  category?: string;
  tag?: string;
  dict?: Dictionary["bookmarks"];
}

export default function Bookmarks({
  bookmarks,
  category,
  tag,
  dict,
}: BookmarksProps) {
  // Filtrar por categoria e tag se especificados
  let filteredBookmarks = bookmarks;

  if (category) {
    filteredBookmarks = filteredBookmarks.filter(
      (bookmark) => bookmark.category === category,
    );
  }

  if (tag) {
    filteredBookmarks = filteredBookmarks.filter((bookmark) =>
      bookmark.tags.includes(tag),
    );
  }

  return (
    <div className="space-y-4">
      {filteredBookmarks.map((bookmark) => (
        <Card key={bookmark.id}>
          <div className="flex items-start justify-between gap-4">
            <CardTitle href={bookmark.url} external>
              {bookmark.title}
            </CardTitle>
            <span className="flex shrink-0 items-center gap-1.5 pt-1 text-xs text-muted">
              <span className="hidden sm:inline">
                {new URL(bookmark.url).hostname}
              </span>
              <ExternalLink size={14} />
            </span>
          </div>

          <CardDescription>{bookmark.description}</CardDescription>

          <CardFooter>
            <CardBadge
              href={`/favoritos?category=${encodeURIComponent(bookmark.category)}`}
            >
              {bookmark.category}
            </CardBadge>
            <CardTags tags={bookmark.tags} basePath="/favoritos" />
          </CardFooter>
        </Card>
      ))}

      {filteredBookmarks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted">
            {dict?.noBookmarksFound ?? "Nenhum favorito encontrado"}
            {(category || tag) && (
              <>
                {" "}
                {dict?.noBookmarksFor ?? "para"}{" "}
                {category && <strong>{category}</strong>}
                {tag && <strong>#{tag}</strong>}
              </>
            )}
          </p>
          {(category || tag) && (
            <Link
              href="/favoritos"
              className="text-sm text-accent hover:text-accent-hover mt-2 inline-block"
            >
              {dict?.seeAllBookmarks ?? "Ver todos os favoritos →"}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
