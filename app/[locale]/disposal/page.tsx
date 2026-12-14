import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getCountry, getLanguage, routing, type AppLocale } from "@/lib/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { getCountryProcess } from "@/content/countries";
import { NotAvailableYet } from "@/components/NotAvailableYet";

// Mirrors `app/[locale]/layout.tsx`'s static-export pattern: every
// combined country+language locale gets its own prerendered page.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/disposal">): Promise<Metadata> {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "disposal" });

  return buildMetadata({
    locale: loc,
    pathname: "/disposal",
    title: t("title"),
    description: t("confirmationNote"),
  });
}

export default async function DisposalPage({
  params,
}: PageProps<"/[locale]/disposal">) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  setRequestLocale(locale);

  const language = getLanguage(loc);
  const country = getCountry(loc);
  const t = await getTranslations("disposal");
  const process = getCountryProcess(country);

  if (!process) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-8 lg:px-10">
      <h1 className="text-3xl font-bold text-brand-primary">
        {t("title")} - {process.countryName[language]}
      </h1>

      {!process.available ? (
        <div className="mt-8">
          <NotAvailableYet
            title={t("notAvailableTitle")}
            message={process.intro[language]}
          />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-8">
          <p className="text-base text-brand-text">{process.intro[language]}</p>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-semibold uppercase tracking-wide text-brand-primary">
                {t("labelProvider")}
              </dt>
              <dd className="text-base text-brand-text">
                {process.labelProvider[language]}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold uppercase tracking-wide text-brand-primary">
                {t("document")}
              </dt>
              <dd className="text-base text-brand-text">
                {process.documentName[language]}
              </dd>
            </div>
          </dl>

          <div>
            <h2 className="text-xl font-semibold text-brand-primary">
              {t("stepsTitle")}
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-base text-brand-text">
              {process.steps[language].map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <p className="text-sm font-medium text-brand-text">
            {t("confirmationNote")}
          </p>
        </div>
      )}
    </div>
  );
}
