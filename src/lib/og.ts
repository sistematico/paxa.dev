import type { Metadata } from "next";
import { getBaseUrl, type Locale } from "@/i18n/config";

/**
 * Default link-preview image (Open Graph + Twitter Card).
 * The URL must be absolute: most crawlers do not resolve relative paths.
 */
export const ogImage = {
  url: "https://paxa.dev/images/paxa-og.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "paxa.dev",
};

/** Title, description, URL and preview image for a page, for every platform. */
export function pageMetadata({
  locale,
  path = "",
  title,
  description,
}: {
  locale: Locale;
  path?: string;
  title: string;
  /** LinkedIn asks for at least 100 characters */
  description: string;
}): Metadata {
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${getBaseUrl(locale)}${path}`,
      siteName: "Paxá",
      images: [ogImage],
      locale: locale === "pt" ? "pt_BR" : "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
