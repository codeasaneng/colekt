"use client";
import { useState, useCallback } from "react";
import { en } from "../i18n/en";
import { pt } from "../i18n/pt";
import type { Translations } from "../i18n/en";

type Locale = "en" | "pt";

const dictionaries: Record<Locale, Translations> = {
  en,
  pt,
};

export function useTranslation(defaultLocale: Locale = "en") {
  const [locale, setLocale] = useState<Locale>(defaultLocale);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      const keys = key.split(".");
      let value: any = dictionaries[locale];

      for (const k of keys) {
        if (value === undefined) break;
        value = value[k];
      }

      if (typeof value !== "string") {
        return key;
      }

      if (params) {
        return Object.entries(params).reduce(
          (str, [k, v]) => str.replace(new RegExp(`{${k}}`, "g"), String(v)),
          value
        );
      }

      return value;
    },
    [locale]
  );

  return { t, locale, setLocale };
}
