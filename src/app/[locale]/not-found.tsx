"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

const texts = {
  pt: { title: "Erro 404", message: "Página não encontrada", back: "Voltar" },
  en: { title: "Error 404", message: "Page not found", back: "Go back" },
};

export default function NotFound() {
  // not-found não recebe params como prop
  const params = useParams<{ locale: string }>();
  const t = params?.locale === "en" ? texts.en : texts.pt;

  return (
    <div className="flex flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <h1 className="text-4xl font-bold uppercase text-foreground">
        {t.title}
      </h1>
      <p className="text-muted">{t.message}</p>
      <img
        src="/images/404.gif"
        alt=""
        width={480}
        height={354}
        className="h-auto max-w-full rounded"
      />
      <Link
        className="group flex items-center gap-1 rounded border border-border px-3 py-2 text-foreground transition-colors hover:text-accent"
        href="/"
      >
        <ArrowLeft className="size-5 transition-transform duration-300 ease-in-out group-hover:-translate-x-1" />
        {t.back}
      </Link>
    </div>
  );
}
