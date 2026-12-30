"use client";

import { useState, useEffect } from "react";
import { AArrowUp } from "lucide-react";
import {
  FONT_SIZE_KEY,
  readPreference,
  writePreference,
} from "@/lib/preferences";

const fontSizes = [
  { label: "XS", value: "14px" },
  { label: "S", value: "15px" },
  { label: "M", value: "16px" },
  { label: "L", value: "18px" },
  { label: "XL", value: "20px" },
] as const;

type FontSize = (typeof fontSizes)[number]["value"];

const DEFAULT_SIZE: FontSize = "16px";

export default function FontSwitcher() {
  const [size, setSize] = useState<FontSize>(DEFAULT_SIZE);

  useEffect(() => {
    const stored = readPreference(FONT_SIZE_KEY);
    const match = fontSizes.find((f) => f.value === stored);
    // Older versions saved the default without the user choosing it, so it
    // must not be promoted to the shared cookie.
    if (!match || match.value === DEFAULT_SIZE) return;
    setSize(match.value);
    document.documentElement.style.fontSize = match.value;
    writePreference(FONT_SIZE_KEY, match.value);
  }, []);

  function cycle() {
    const idx = fontSizes.findIndex((f) => f.value === size);
    const next = fontSizes[(idx + 1) % fontSizes.length].value;
    setSize(next);
    document.documentElement.style.fontSize = next;
    writePreference(FONT_SIZE_KEY, next);
  }

  const currentLabel = fontSizes.find((f) => f.value === size)?.label ?? "M";

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Tamanho da fonte: ${currentLabel}`}
      title={`Fonte: ${currentLabel}`}
      className="relative flex items-center justify-center size-9 rounded-md
        transition-colors duration-300 ease-in-out cursor-pointer"
    >
      <AArrowUp strokeWidth={1.5} className="size-5 text-foreground" />
    </button>
  );
}
