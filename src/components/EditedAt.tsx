import { Pencil } from "lucide-react";
import { formatDate } from "@/actions/posts";

const LABELS: Record<string, string> = {
  pt: "Editado em",
  en: "Edited on",
};

/** Edit marker, rendered only when the content changed after publication. */
export default function EditedAt({
  publishedAt,
  updatedAt,
  locale = "pt",
}: {
  publishedAt: string;
  updatedAt?: string;
  locale?: string;
}) {
  if (!updatedAt || updatedAt <= publishedAt) return null;

  return (
    <span className="inline-flex items-center gap-1 rounded border border-accent/40 px-1.5 py-0.5 text-xs text-accent tabular-nums">
      <Pencil size={11} aria-hidden="true" />
      <span>
        {LABELS[locale] ?? LABELS.pt}{" "}
        <time dateTime={updatedAt}>{formatDate(updatedAt, false, locale)}</time>
      </span>
    </span>
  );
}
