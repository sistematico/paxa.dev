"use client";

import { useId, useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

interface FilterPanelProps {
  title: string;
  /** What is inside, e.g. "Categorias · Tags" */
  hint: string;
  /** How many filters are applied */
  activeCount: number;
  children: React.ReactNode;
}

// While the filters are stacked above the list they start closed behind a
// button; as a sidebar, on large screens, they are always visible.
export default function FilterPanel({
  title,
  hint,
  activeCount,
  children,
}: FilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={id}
        className={`lg:hidden flex w-full cursor-pointer items-center gap-3 rounded-xl border bg-background-alt p-2.5 pr-4 text-left transition-colors duration-300 ${
          isOpen ? "border-accent/40" : "border-border/40"
        }`}
      >
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-lg transition-colors duration-300 ${
            isOpen
              ? "bg-accent/15 text-accent"
              : "bg-surface-alt/40 text-nav-link"
          }`}
        >
          <SlidersHorizontal className="size-4.5" />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block font-semibold">{title}</span>
          <span className="mt-0.5 block truncate text-xs text-nav-link">
            {hint}
          </span>
        </span>
        {activeCount > 0 && (
          <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-accent px-1.5 text-xs font-semibold tabular-nums text-background">
            {activeCount}
          </span>
        )}
        <ChevronDown
          className={`size-5 shrink-0 text-nav-link transition-transform duration-300 motion-reduce:transition-none ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        id={id}
        // Picking a filter closes the panel, so the results come into view
        onClickCapture={(event) => {
          if ((event.target as Element).closest("a")) setIsOpen(false);
        }}
        className={`grid transition-[grid-template-rows,opacity,visibility] duration-350 ease-out motion-reduce:transition-none lg:visible lg:grid-rows-[1fr] lg:opacity-100 ${
          isOpen
            ? "visible grid-rows-[1fr] opacity-100"
            : "invisible grid-rows-[0fr] opacity-0"
        }`}
      >
        <div
          className={`min-h-0 overflow-hidden transition-transform duration-350 ease-out motion-reduce:transition-none lg:translate-y-0 lg:overflow-visible ${
            isOpen ? "translate-y-0" : "-translate-y-3"
          }`}
        >
          <div className="space-y-4 pt-4 lg:pt-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
