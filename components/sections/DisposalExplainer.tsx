import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";

/**
 * Plain-language explanation of disposal + Entsorgungsbestätigungen
 * (disposal confirmations), with a teaser that the exact process differs
 * by country, linking to the step-2 `/disposal` page for the full,
 * country-specific steps. Split layout (copy left, a small step-by-step
 * card right) instead of one long centered paragraph, so the section
 * reads as a short process instead of a wall of text.
 */
export async function DisposalExplainer() {
  const t = await getTranslations("sections.disposalExplainer");

  return (
    <section className="bg-brand-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:px-10">
        <div>
          <h2 className="text-2xl font-bold text-brand-primary sm:text-3xl">
            {t("heading")}
          </h2>
          <p className="mt-4 text-base text-brand-text sm:text-lg">
            {t("body")}
          </p>
          <p className="mt-3 text-sm font-medium text-brand-text">
            {t("countryNote")}
          </p>
          <div className="mt-8">
            <Link
              href="/disposal"
              className="inline-flex items-center justify-center rounded-md bg-brand-primary px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary-dark"
            >
              {t("cta")}
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-sm sm:p-8">
          <ol className="flex flex-col gap-5">
            {(["requestLabel", "sendItem", "getConfirmation"] as const).map(
              (stepKey, index) => (
                <li key={stepKey} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-primary text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="pt-1 text-sm text-brand-text sm:text-base">
                    {t(`miniSteps.${stepKey}`)}
                  </span>
                </li>
              ),
            )}
          </ol>
        </div>
      </div>
    </section>
  );
}
