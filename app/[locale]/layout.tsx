import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type AppLocale } from "@/lib/i18n/routing";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { organizationJsonLd } from "@/lib/structured-data";
import { buildMetadata, SITE_URL } from "@/lib/seo";
import {
  GoogleTagManagerNoScript,
  GoogleTagManagerScript,
} from "@/components/GoogleTagManager";
import { ConsentBanner } from "@/components/ConsentBanner";
import { CampaignLinkCapture } from "@/components/CampaignLinkCapture";
import "../globals.css";

const brandSans = Inter({
  subsets: ["latin"],
  variable: "--font-brand-sans",
  display: "swap",
});

// This is the ONLY root layout (there is no app/layout.tsx): the `[locale]`
// segment is a "root parameter" per Next.js' i18n guide, which lets this
// layout own <html>/<body> and set `lang` per locale.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "metadata" });
  const title = t("siteName");
  const description = t("tagline");

  return {
    ...buildMetadata({ locale: loc, pathname: "/", title, description }),
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: `%s - ${title}`,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enables static rendering for every page nested under this layout.
  setRequestLocale(locale);

  const t = await getTranslations("common");

  return (
    <html lang={locale} className={`${brandSans.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-white text-foreground antialiased">
        <JsonLd data={organizationJsonLd(locale as AppLocale)} />
        <GoogleTagManagerScript />
        <GoogleTagManagerNoScript />
        <CampaignLinkCapture />
        <NextIntlClientProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
          >
            {t("skipToContent")}
          </a>
          <Header />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </NextIntlClientProvider>
        <ConsentBanner />
      </body>
    </html>
  );
}
