import { AudioPlayerProvider } from "@/contexts/AudioPlayerContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TopLoader from "@/components/TopLoader";
import TouchGestures from "@/components/TouchGestures";
import LocaleDetector from "@/components/LocaleDetector";
import type { Metadata } from "next";
import { locales, type Locale, defaultLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { pageMetadata } from "@/lib/og";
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

  return pageMetadata({
    locale: safeLocale,
    title: dict.home.metaTitle,
    description: dict.home.metaDesc,
  });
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
  // Fixed time zone, or it would be the one of the server
  const buildTime = new Date(process.env.BUILD_TIME!).toLocaleString(htmlLang, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Campo_Grande",
  });

  return (
    <html lang={htmlLang} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
        <link
          rel="shortcut icon"
          href="/images/paxa-favicon.svg"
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
        <div aria-hidden="true" className="paxa-watermark" />
        <LocaleDetector locale={safeLocale} />
        <TopLoader color="var(--color-accent)" showSpinner={true} />
        <TouchGestures />
        <ThemeProvider>
          <AudioPlayerProvider>
            <div className="flex flex-col min-h-screen overflow-x-clip">
              <Header locale={safeLocale} dict={dict} />
              <main className="flex-1 container mx-auto px-1 md:px-4">
                {children}
              </main>
              <div aria-hidden="true" className="build-label">
                <span className="build-time">{buildTime} · </span>
                <span className="build-id">{process.env.BUILD_LABEL}</span>
              </div>
              <Footer dict={dict} />
            </div>
          </AudioPlayerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
