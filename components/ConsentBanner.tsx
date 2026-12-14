"use client";

import { setConsent, useConsent } from "@/lib/consent";
import { routing } from "@/lib/i18n/routing";

// The banner itself isn't localized (see below), so the "cookie policy"
// link below just points at the cookies page under the default locale
// rather than trying to resolve the visitor's current one.
const COOKIES_PAGE_HREF = `/${routing.defaultLocale}/cookies/`;

/**
 * Bottom-fixed GDPR consent banner, mounted once in both root layouts that
 * carry tracking (`app/[locale]/layout.tsx` and `app/campaigns/layout.tsx`)
 * - see `lib/consent.ts` for the shared cookie read/write logic both this
 * banner and the gated analytics scripts rely on.
 *
 * Deliberately not localized through next-intl: the `/campaigns/<slug>`
 * route lives outside the `[locale]` segment and has no
 * `NextIntlClientProvider`, so a single shared component needs copy that
 * works without it. English-only matches the campaign page's own content
 * (see `content/campaigns.ts`), and still covers the main bilingual site
 * as a reasonable default for a draft that has no real legal copy yet.
 */
export function ConsentBanner() {
  const consent = useConsent();

  // Already decided (either way) - nothing to show.
  if (consent !== undefined) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-[90] border-t border-brand-border bg-white p-4 shadow-[0_-4px_12px_rgba(0,0,0,0.08)] sm:p-6"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-brand-text">
          We use cookies and similar technologies (analytics via Google Tag
          Manager) to understand how this site is used. These only run after
          you accept - see our{" "}
          <a
            href={COOKIES_PAGE_HREF}
            className="font-semibold text-brand-primary underline underline-offset-2 hover:text-brand-primary-dark"
          >
            cookie policy
          </a>{" "}
          for details.
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => setConsent("denied")}
            className="rounded-md border border-brand-border px-4 py-2 text-sm font-semibold text-brand-text transition-colors hover:bg-brand-surface"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => setConsent("granted")}
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary-dark"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
