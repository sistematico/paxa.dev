"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Home,
  ScrollText,
  Mail,
  HardHat,
  Bookmark,
  FileText,
  SquareBottomDashedScissors,
  type LucideIcon,
} from "lucide-react";
import type { Dictionary } from "@/i18n";
import { SECTIONS, type Section } from "@/lib/sections";

interface NavbarProps {
  dict?: Dictionary;
}

export default function Navbar({ dict }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const n = dict?.nav;

  const links: Record<Section, { name: string; icon: LucideIcon }> = {
    "/": { name: n?.home ?? "Início", icon: Home },
    "/posts": { name: n?.blog ?? "Blog", icon: ScrollText },
    "/projetos": { name: n?.projects ?? "Projetos", icon: HardHat },
    "/cheatsheets": { name: n?.cheatsheets ?? "CheatSheets", icon: FileText },
    "/snippets": {
      name: n?.snippets ?? "Snippets",
      icon: SquareBottomDashedScissors,
    },
    "/favoritos": { name: n?.bookmarks ?? "Favoritos", icon: Bookmark },
    "/contato": { name: n?.contact ?? "Contato", icon: Mail },
  };
  const navLinks = SECTIONS.map((href) => ({ href, ...links[href] }));

  // Strip locale prefix for matching (e.g. /en/posts -> /posts)
  const cleanPath = pathname.replace(/^\/(pt|en)/, "") || "/";

  function isActive(href: string) {
    if (href === "/") return cleanPath === "/";
    return cleanPath.startsWith(href);
  }

  return (
    <>
      {/* Hamburger Button - Visible on mobile only */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden flex flex-col justify-center items-center w-9 h-9 rounded-md hover:bg-surface-alt/50 transition-colors"
        aria-label="Toggle menu"
        aria-expanded={isOpen}
      >
        <span
          className={`block w-6 h-0.5 rounded-full bg-foreground transition-all duration-300 ease-in-out ${
            isOpen ? "rotate-45 translate-y-2" : ""
          }`}
        />
        <span
          className={`block w-6 h-0.5 rounded-full bg-foreground my-1.5 transition-all duration-300 ease-in-out ${
            isOpen ? "opacity-0" : ""
          }`}
        />
        <span
          className={`block w-6 h-0.5 rounded-full bg-foreground transition-all duration-300 ease-in-out ${
            isOpen ? "-rotate-45 -translate-y-2" : ""
          }`}
        />
      </button>

      {/* Mobile Menu */}
      <nav
        className={`lg:hidden absolute left-0 right-0 top-full z-40 bg-background shadow-lg border-b border-border/50 px-4 flex flex-col gap-1 transition-all duration-300 ease-in-out ${
          isOpen
            ? "visible max-h-[calc(100svh-4rem)] overflow-y-auto opacity-100 py-3"
            : "invisible max-h-0 overflow-hidden opacity-0 py-0"
        }`}
      >
        {navLinks.map((link) => {
          const active = isActive(link.href);
          return (
            <Link
              key={link.name}
              className={`flex shrink-0 items-center gap-3 rounded-xl w-full p-2 text-base transition-colors ${
                active
                  ? "bg-accent/10 text-accent font-semibold"
                  : "text-foreground hover:bg-surface-alt/40 active:bg-surface-alt/60"
              }`}
              href={link.href}
              aria-current={active ? "page" : undefined}
              onClick={() => setIsOpen(false)}
            >
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  active ? "bg-accent/15" : "bg-surface-alt/40 text-nav-link"
                }`}
              >
                <link.icon className="size-5" />
              </span>
              {link.name}
            </Link>
          );
        })}
      </nav>

      {/* Desktop Menu */}
      <nav className="hidden lg:flex flex-row items-center gap-1">
        {navLinks.map((link) => (
          <Link
            key={link.name}
            className={`nav-glow flex items-center gap-1.5 rounded-md text-sm px-2.5 py-1.5 transition-colors ${
              isActive(link.href)
                ? "text-accent font-medium"
                : "text-nav-link hover:text-foreground"
            }`}
            href={link.href}
          >
            <link.icon className="size-4" />
            {link.name}
          </Link>
        ))}
      </nav>
    </>
  );
}
