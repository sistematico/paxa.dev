"use client";

import { useState, useCallback } from "react";
import { Copy, Check } from "lucide-react";

export default function CodeBlock({
  html,
  code,
  language,
}: {
  html: string;
  code: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  const isSingleLine = !code.includes("\n");

  const copyButton = (
    <button
      type="button"
      onClick={handleCopy}
      className="flex shrink-0 items-center gap-1.5 text-xs text-[#9aa5b1] hover:text-white transition-colors"
      aria-label="Copiar código"
    >
      {copied ? (
        <>
          <Check className="size-4" />
          <span>Copiado!</span>
        </>
      ) : (
        <>
          <Copy className="size-4" />
          <span className="hidden sm:inline">Copiar</span>
        </>
      )}
    </button>
  );

  const codeContent = (
    <div
      className="shiki-wrapper min-w-0 flex-1 overflow-x-auto [&>pre]:p-4 [&>pre]:text-[1.0625rem] [&>pre]:leading-relaxed [&>pre]:!bg-transparent [&>pre]:m-0"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );

  // One-liners skip the header bar, which would be taller than the code itself
  if (isSingleLine) {
    return (
      <div className="flex items-center rounded-lg border border-border bg-[#1e2429] overflow-hidden pr-4">
        {codeContent}
        {copyButton}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-[#1e2429] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/50 bg-[#1a1f24]">
        <span className="text-xs font-mono text-[#9aa5b1] select-none">
          {language || "code"}
        </span>
        {copyButton}
      </div>
      {codeContent}
    </div>
  );
}
