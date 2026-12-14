"use client";

import { resetConsent } from "@/lib/consent";

type ManageCookiesButtonProps = {
  label: string;
  note: string;
};

/**
 * Lets a visitor reopen `ConsentBanner` from the cookies page to change
 * their earlier choice, by clearing the stored consent cookie - the
 * closest equivalent to the "cookie settings" modal the live site has no
 * version of at all (see `app/[locale]/cookies/page.tsx`).
 */
export function ManageCookiesButton({ label, note }: ManageCookiesButtonProps) {
  return (
    <div className="mt-8 flex flex-col items-start gap-2 border-t border-brand-border pt-8">
      <button
        type="button"
        onClick={() => resetConsent()}
        className="inline-flex items-center justify-center rounded-md bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary-dark"
      >
        {label}
      </button>
      <p className="text-xs text-brand-text">{note}</p>
    </div>
  );
}
