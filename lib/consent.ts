"use client";

/**
 * Single source of truth for the GDPR consent cookie, shared by
 * `components/ConsentBanner.tsx` (which writes it) and
 * `components/GoogleTagManager.tsx` / `lib/campaignTracking.ts` (which
 * read it to decide whether analytics is allowed to run). A cookie is used
 * rather than `localStorage`, matching `LanguageSwitcher`'s existing
 * `innbit_locale` cookie pattern - both are small, non-sensitive choices
 * that are fine to read client-side on a static export.
 */

import { useEffect, useState } from "react";

export const CONSENT_COOKIE_NAME = "innbit_consent";
const CONSENT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // ~6 months

export type ConsentValue = "granted" | "denied";

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`))
    ?.split("=")[1];
}

function writeCookie(name: string, value: string, maxAgeSeconds: number) {
  document.cookie = `${name}=${value}; max-age=${maxAgeSeconds}; path=/`;
}

/** The event name dispatched on `window` whenever the consent choice changes, so any mounted component (banner, gated scripts) can react without polling. */
export const CONSENT_CHANGE_EVENT = "innbit:consent-change";

/** Reads the visitor's current consent choice, or `undefined` if they haven't decided yet. */
export function getConsent(): ConsentValue | undefined {
  const raw = readCookie(CONSENT_COOKIE_NAME);
  return raw === "granted" || raw === "denied" ? raw : undefined;
}

/** Persists the visitor's consent choice and notifies any listeners (see `CONSENT_CHANGE_EVENT`). */
export function setConsent(value: ConsentValue): void {
  writeCookie(CONSENT_COOKIE_NAME, value, CONSENT_COOKIE_MAX_AGE_SECONDS);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT));
  }
}

/** Convenience check used by analytics/tracking code: only `"granted"` counts. */
export function hasConsented(): boolean {
  return getConsent() === "granted";
}

/**
 * Clears the visitor's stored consent choice (used by the cookies page's
 * "Manage cookie settings" button) so `ConsentBanner` treats them as
 * undecided again and reappears, letting them pick a different choice -
 * the live site has no cookie page or consent mechanism at all, so this
 * is the closest equivalent to "reopen the cookie modal".
 */
export function resetConsent(): void {
  writeCookie(CONSENT_COOKIE_NAME, "", 0);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT));
  }
}

/**
 * Client hook exposing the current consent choice, kept in sync with
 * `CONSENT_CHANGE_EVENT` so the banner disappearing and gated scripts
 * (re)loading both react to the same change without a page reload.
 * `undefined` means "not decided yet" (the banner should still be shown).
 */
export function useConsent(): ConsentValue | undefined {
  const [consent, setConsentState] = useState<ConsentValue | undefined>(
    () => getConsent(),
  );

  useEffect(() => {
    const handleChange = () => setConsentState(getConsent());
    // Re-read once on mount too, since the initial render above may have
    // run before hydration had access to `document.cookie`.
    handleChange();
    window.addEventListener(CONSENT_CHANGE_EVENT, handleChange);
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, handleChange);
  }, []);

  return consent;
}
