import { getTranslations } from "next-intl/server";

const APP_URL = "https://app.innbit.io";

// Order matches the real innbit pricing page: Lite (free) up to Extended
// (highest self-serve tier), each key matching a `pricing.tiers.*` message.
const TIER_KEYS = ["lite", "compact", "standard", "extended"] as const;

/**
 * Four pricing tier cards using innbit's real self-serve pricing, plus a
 * note that enterprise/custom pricing is available on request. Mobile-first:
 * a single stacked column that grows into a 4-across grid on larger screens.
 */
export async function Pricing() {
  const t = await getTranslations("pricing");

  return (
    <section id="pricing" className="bg-brand-surface">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-brand-primary-dark sm:text-3xl">
            {t("heading")}
          </h2>
          <p className="mt-4 text-base text-brand-text sm:text-lg">
            {t("subheading")}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TIER_KEYS.map((key) => {
            const isFree = key === "lite";

            return (
              <div
                key={key}
                className="flex flex-col rounded-lg border border-brand-border bg-white p-6"
              >
                {isFree && (
                  <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-primary px-3 py-1 text-xs font-semibold text-white">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h4l2-3h4l2 3h4M5 7l2 11a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l2-11" />
                    </svg>
                    {t("disposalOnlyBadge")}
                  </span>
                )}
                <h3 className="text-lg font-semibold text-brand-primary">
                  {t(`tiers.${key}.name`)}
                </h3>

                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-black text-brand-primary">
                    {t(`tiers.${key}.price`)}
                  </span>
                  {!isFree && (
                    <span className="text-sm text-brand-text">
                      {t("perMonth")}
                    </span>
                  )}
                </div>
                {!isFree && (
                  <p className="text-xs text-brand-text">{t("excludingVat")}</p>
                )}

                <p className="mt-2 text-sm font-semibold text-brand-secondary">
                  {t(`tiers.${key}.users`)}
                </p>
                <p className="mt-3 flex-1 text-sm text-brand-text">
                  {t(`tiers.${key}.description`)}
                </p>

                <a
                  href={APP_URL}
                  className="mt-6 inline-flex items-center justify-center rounded-md bg-brand-primary px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary-dark"
                >
                  {t(`tiers.${key}.cta`)}
                </a>
              </div>
            );
          })}
        </div>

        <p className="mt-10 text-center text-sm text-brand-text">
          {t("enterpriseNote")}
        </p>
      </div>
    </section>
  );
}
