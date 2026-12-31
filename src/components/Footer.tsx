"use client";

import HomepageViewCounter from "@/components/HomepageViewCounter";
import TaglineCarousel from "@/components/TaglineCarousel";
import type { Dictionary } from "@/i18n/types";

// Inline SVGs instead of react-simple-icons: its icons always render a <title>,
// which link-preview crawlers (LinkedIn) can mistake for the page title.
const redditPath =
  "M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z";
const xPath =
  "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z";
const gitPath =
  "M13.09 23.549a1.54 1.54 0 0 1-2.18 0L.451 13.089a1.54 1.54 0 0 1 0-2.179l7.191-7.19 2.733 2.733a1.85 1.85 0 0 0 .964 2.326v6.66a1.849 1.849 0 1 0 1.54 0V8.957l2.508 2.508a1.85 1.85 0 1 0 1.09-1.09l-2.634-2.634a1.85 1.85 0 0 0-2.378-2.377L8.73 2.63 10.91.451a1.54 1.54 0 0 1 2.179 0l10.459 10.46a1.54 1.54 0 0 1 0 2.179z";

function SocialIcon({ path, className }: { path: string; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d={path} />
    </svg>
  );
}

interface FooterProps {
  dict: Dictionary;
}

export default function Footer({ dict }: FooterProps) {
  return (
    <footer className="border-t border-border/50 text-muted text-xs py-4">
      <div className="container mx-auto px-4 flex flex-col md:flex-row md:justify-between items-center gap-2">
        <span>&copy; {new Date().getFullYear()} Paxá</span>
        {/* Temporary: the counter keeps counting while the taglines take its
            place. To bring it back, drop `hidden` and the carousel. */}
        {/* <HomepageViewCounter hidden /> */}
        <TaglineCarousel taglines={dict.footer.taglines} />
        <div className="flex h-5 items-center gap-3">
          <a
            className="text-muted hover:text-foreground transition-colors"
            href="https://reddit.com/u/lsbrum"
            aria-label="Reddit"
            target="_blank"
            rel="noopener noreferrer"
          >
            <SocialIcon path={redditPath} className="w-3.5 h-3.5" />
          </a>
          <a
            className="text-muted hover:text-foreground transition-colors"
            href="https://x.com/sistematico"
            aria-label="X"
            target="_blank"
            rel="noopener noreferrer"
          >
            <SocialIcon path={xPath} className="w-3 h-3" />
          </a>
          <a
            className="text-muted hover:text-foreground transition-colors"
            href="https://git.paxa.dev"
            aria-label="Git"
            target="_blank"
            rel="noopener noreferrer"
          >
            <SocialIcon path={gitPath} className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
