/**
 * No real GTM container ID exists for innbit in this sandbox -
 * innbit.io does not expose one, and inventing one would silently "load" a
 * container that doesn't belong to this project. So this draft ships with
 * analytics OFF by default: `GTM_ID` is only set when the
 * `NEXT_PUBLIC_GTM_ID` env var is actually provided at build time.
 *
 * If you want to try this locally, set `NEXT_PUBLIC_GTM_ID=GTM-XXXXXXX` (a
 * clearly-marked placeholder, not a real container) before `next build`/
 * `next dev` and the Google Tag Manager script will be injected (still
 * gated on visitor consent - see `lib/consent.ts` and
 * `components/GoogleTagManager.tsx`).
 */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || undefined;

export const isGtmConfigured = Boolean(GTM_ID);
