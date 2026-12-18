import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { LOCALIZED_PATHS, localizedPath, type LocalizedPath } from "@/lib/seo-i18n";
import { DICTIONARIES, STORAGE_KEY, detectInitialLanguage, type Dict, type Language } from "@/lib/i18n";

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: Dict;
}

const I18nContext = createContext<I18nContextValue | null>(null);

/**
 * `urlLang` is the language named by the address (/pl, /de, ...). It wins over
 * the stored choice and is rendered on the server, so search engines read each
 * language at its own address.
 */
export function I18nProvider({ children, urlLang }: { children: ReactNode; urlLang?: Language | undefined }) {
  const router = useRouter();
  // Without a language in the address, start at "en" so the first client
  // render matches SSR; the stored/browser language is applied after mount.
  const [stored, setStored] = useState<Language>("en");
  const lang = urlLang ?? stored;

  useEffect(() => {
    if (!urlLang) setStored(detectInitialLanguage());
  }, [urlLang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback(
    (l: Language) => {
      setStored(l);
      try {
        window.localStorage.setItem(STORAGE_KEY, l);
      } catch {
        // ignore
      }
      // Keep public, translated pages at the address for the chosen language.
      const { pathname, searchStr, hash } = router.state.location;
      const prefix = urlLang ? `/${urlLang}` : "";
      const rest = prefix && pathname.startsWith(prefix) ? pathname.slice(prefix.length) : pathname;
      const base = rest === "" || rest === "/" ? "/" : rest.replace(/\/$/, "");
      if ((LOCALIZED_PATHS as readonly string[]).includes(base)) {
        const target = localizedPath(l, base as LocalizedPath);
        if (pathname !== target) router.history.push(`${target}${searchStr}${hash ? `#${hash}` : ""}`);
      }
    },
    [router, urlLang],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ lang, setLang, t: DICTIONARIES[lang] }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
