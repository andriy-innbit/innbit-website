import { getTranslations } from "next-intl/server";
import { AppShowcaseCarousel, type ShowcaseSlide } from "./AppShowcaseCarousel";

// The three real innbit app screenshots, downloaded from the live
// innbit.io homepage ("dashboard_en.png", "devicedetail_en.png",
// "devices_en.png") - shown as a slider so visitors see what the
// product actually looks like, not just marketing copy about it.
const SLIDE_KEYS = ["dashboard", "deviceDetail", "deviceList"] as const;
const SLIDE_IMAGES: Record<(typeof SLIDE_KEYS)[number], string> = {
  dashboard: "/images/app/dashboard_en.png",
  deviceDetail: "/images/app/devicedetail_en.png",
  deviceList: "/images/app/devices_en.png",
};

export async function AppShowcase() {
  const t = await getTranslations("sections.appShowcase");

  const slides: ShowcaseSlide[] = SLIDE_KEYS.map((key) => ({
    src: SLIDE_IMAGES[key],
    alt: t(`slides.${key}.alt`),
    caption: t(`slides.${key}.caption`),
  }));

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-5xl px-4 py-14 text-center sm:px-8 sm:py-20 lg:px-10">
        <h2 className="text-2xl font-bold text-brand-primary sm:text-3xl">
          {t("heading")}
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base text-brand-text sm:text-lg">
          {t("subheading")}
        </p>

        <AppShowcaseCarousel
          slides={slides}
          prevLabel={t("prev")}
          nextLabel={t("next")}
          goToLabels={slides.map((_, i) => t("goTo", { index: i + 1 }))}
        />
      </div>
    </section>
  );
}
