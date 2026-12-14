"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/lib/i18n/navigation";
import { routing, getCountry, getLanguage, type AppLocale, type AppLanguage } from "@/lib/i18n/routing";

const COOKIE_NAME = "innbit_locale";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // 1 year

const languageLabels: Record<AppLanguage, string> = {
  de: "Deutsch",
  en: "English",
};

function readCookie(name: string): string | undefined {
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`))
    ?.split("=")[1];
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; max-age=${COOKIE_MAX_AGE_SECONDS}; path=/`;
}

/**
 * Guesses the visitor's country from the browser's reported languages
 * (`navigator.languages`), looking only at the region part (e.g. "de-AT"
 * -> "at"). Returns `undefined` if no candidate carries an AT/DE region,
 * which `detectLocale` below then treats as "some other country".
 */
function detectCountry(candidates: readonly string[]) {
  for (const raw of candidates) {
    const region = raw.toLowerCase().split("-")[1];
    if (region === "at" || region === "de") return region;
  }
  return undefined;
}

/**
 * Guesses the visitor's language from the browser's reported languages,
 * looking only at the language part (e.g. "en-US" -> "en"). Returns
 * `undefined` if nothing matches "de"/"en".
 */
function detectLanguage(candidates: readonly string[]): AppLanguage | undefined {
  for (const raw of candidates) {
    const language = raw.toLowerCase().split("-")[0];
    if (language === "de" || language === "en") return language;
  }
  return undefined;
}

/**
 * Combines country + language detection into one of the four routed
 * locales. A static export has no server/middleware to read the
 * `Accept-Language` request header, so this only runs client-side after
 * hydration and is best-effort, not a substitute for real server-side
 * negotiation.
 *
 * Only the *language* is ever exposed as a manual choice in the UI (see
 * the dropdown below) - the country is always auto-detected, since asking
 * a visitor to also pick their country turned a two-option language
 * switch into a confusing four-option country+language one. Visitors
 * whose browser doesn't report Austria or Germany default to "en-at":
 * English, since they're unlikely to be German speakers, paired with
 * Austria as innbit's home market.
 */
function detectLocale(candidates: readonly string[]): AppLocale {
  const country = detectCountry(candidates);
  if (country) {
    const language = detectLanguage(candidates) ?? "de";
    const combined = `${language}-${country}` as AppLocale;
    if (routing.locales.includes(combined)) return combined;
  }
  return "en-at";
}

export function LanguageSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const activeLocale = useLocale() as AppLocale;
  const t = useTranslations("nav");
  const hasAutoDetected = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hasAutoDetected.current) return;
    hasAutoDetected.current = true;

    // A manual language choice (or a previously detected one) always
    // wins: if a cookie already records one, respect it instead of
    // re-running detection.
    const stored = readCookie(COOKIE_NAME);
    if (stored && routing.locales.includes(stored as AppLocale)) {
      return;
    }

    const detected = detectLocale(navigator.languages ?? [navigator.language]);
    writeCookie(COOKIE_NAME, detected);
    if (detected !== activeLocale) {
      router.replace(pathname, { locale: detected });
    }
    // Only ever run once, right after mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Outside-click + Escape close the dropdown. A plain mousedown listener
  // (rather than relying on blur) also handles clicks on the option
  // buttons themselves cleanly, since they already call `setIsOpen(false)`
  // on selection.
  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const selectLanguage = (nextLanguage: AppLanguage) => {
    // Only the language changes here - the country stays whatever was
    // already auto-detected (or previously chosen) for this visitor.
    const country = getCountry(activeLocale);
    const nextLocale = `${nextLanguage}-${country}` as AppLocale;
    writeCookie(COOKIE_NAME, nextLocale);
    setIsOpen(false);
    router.push(pathname, { locale: nextLocale });
  };

  const activeLanguage = getLanguage(activeLocale);

  return (
    <div ref={containerRef} className="relative w-fit text-sm font-medium">
      {/* A real native <select>'s dropdown is positioned by the browser/OS
          (on macOS it centers the selected option under the pointer
          rather than placing the list under the trigger), which can't be
          forced via CSS - that's what made the popup appear detached from
          the pill. This is a custom button + listbox instead, so the
          option list below is a normal absolutely-positioned element we
          fully control, anchored directly under the trigger. */}
      <button
        type="button"
        id="language-switcher"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={t("languageSwitcher")}
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center gap-2 rounded-full border border-brand-border bg-white py-2 pl-4 pr-3 text-sm font-medium text-brand-text shadow-sm transition-colors hover:border-brand-primary focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
      >
        <span>{languageLabels[activeLanguage]}</span>
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-brand-text/60 transition-transform ${isOpen ? "rotate-180" : ""}`}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m5 7.5 5 5 5-5" />
        </svg>
      </button>
      {isOpen && (
        <ul
          role="listbox"
          aria-label={t("languageSwitcher")}
          className="absolute right-0 top-full z-50 mt-1 w-full min-w-[9rem] overflow-hidden rounded-xl border border-brand-border bg-white py-1 shadow-lg"
        >
          {(Object.keys(languageLabels) as AppLanguage[]).map((language) => (
            <li key={language} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={language === activeLanguage}
                onClick={() => selectLanguage(language)}
                className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm font-medium transition-colors hover:bg-brand-surface ${
                  language === activeLanguage ? "text-brand-primary-dark" : "text-brand-text"
                }`}
              >
                {languageLabels[language]}
                {language === activeLanguage && (
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                    className="h-4 w-4"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4 10 4 4 8-8" />
                  </svg>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
      {/* France has no routed locale yet (see content/countries.ts) and
          country is never a manual choice here - its "not available yet"
          state only ever shows up inside the disposal page's own content. */}
    </div>
  );
}
