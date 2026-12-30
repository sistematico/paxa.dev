import { AudioPlayerProvider } from "@/contexts/AudioPlayerContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TopLoader from "@/components/TopLoader";
import LocaleDetector from "@/components/LocaleDetector";
import type { Metadata } from "next";
import { locales, type Locale, defaultLocale, getBaseUrl } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { ogImage } from "@/lib/og";
import { preferencesScript } from "@/lib/preferences";
import "../globals.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const safeLocale = (
    locales.includes(locale as Locale) ? locale : defaultLocale
  ) as Locale;
  const dict = await getDictionary(safeLocale);
  const ogLocale = safeLocale === "pt" ? "pt_BR" : "en_US";

  return {
    title: "Paxá",
    description: dict.home.tagline,
    openGraph: {
      title: "Paxá",
      description: dict.home.tagline,
      url: getBaseUrl(safeLocale),
      siteName: "Paxá",
      images: [ogImage],
      locale: ogLocale,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Paxá",
      description: dict.home.tagline,
      images: [ogImage],
    },
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const safeLocale = (
    locales.includes(locale as Locale) ? locale : defaultLocale
  ) as Locale;
  const dict = await getDictionary(safeLocale);
  const htmlLang = safeLocale === "pt" ? "pt-BR" : "en";

  return (
    <html lang={htmlLang} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
        <link
          rel="shortcut icon"
          href="/images/favicon.svg"
          type="image/svg+xml"
          sizes="any"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-(family-name:--font-nunito)">
        <LocaleDetector locale={safeLocale} />
        <TopLoader color="var(--color-accent)" showSpinner={true} />
        <ThemeProvider>
          <AudioPlayerProvider>
            <div className="flex flex-col min-h-screen">
              <Header locale={safeLocale} dict={dict} />
              <main className="flex-1 container mx-auto px-1 md:px-4">
                {children}
              </main>
              <Footer />
            </div>
          </AudioPlayerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
