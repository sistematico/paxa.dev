"use client";

import { useEffect } from "react";
import type { Locale } from "@/i18n/config";
import { LOCALE_KEY, readPreference, writePreference } from "@/lib/preferences";

const ptCountries = new Set(["BR", "PT", "AO", "MZ", "CV", "GW", "ST", "TL"]);

export default function LocaleDetector({ locale }: { locale: Locale }) {
  useEffect(() => {
    if (readPreference(LOCALE_KEY)) return;

    const controller = new AbortController();

    fetch("https://ipapi.co/json/", { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        const country: string = data?.country_code || "";
        const detected: Locale = ptCountries.has(country) ? "pt" : "en";

        writePreference(LOCALE_KEY, detected);
        // Storage blocked: redirecting would repeat on every visit
        if (!readPreference(LOCALE_KEY)) return;

        if (detected !== locale) {
          const pathname =
            window.location.pathname.replace(/^\/(pt|en)/, "") || "/";
          if (process.env.NODE_ENV !== "production") {
            window.location.href = `/${detected}${pathname === "/" ? "" : pathname}`;
          } else {
            const host = detected === "en" ? "en.paxa.dev" : "paxa.dev";
            window.location.href = `https://${host}${pathname}`;
          }
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [locale]);

  return null;
}
