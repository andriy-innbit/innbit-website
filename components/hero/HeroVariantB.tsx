import Image from "next/image";
import { getTranslations } from "next-intl/server";

const APP_URL = "https://app.innbit.io";

/**
 * Hero direction B: split layout (copy left, illustrative graphic right on
 * wider screens; graphic stacks below the copy on mobile), with a single
 * "Start free trial" CTA (the earlier secondary "Log in" button was
 * removed - the product's own login lives at app.innbit.io and isn't
 * part of this marketing site's funnel). The graphic is the real practice
 * photo also used on the live innbit.io hero
 * (public/images/hero/innbit-hero-bg.webp), replacing an earlier flat
 * "dashboard mockup" SVG placeholder that read as a generic wireframe
 * rather than a real product. An earlier amber-tinted decorative shape
 * behind the photo read as a stray yellow background on review, so the
 * photo now just sits on a plain white background with a shadow.
 */
export async function HeroVariantB() {
  const t = await getTranslations("home.heroB");

  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-28">
        <div className="text-center lg:text-left">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-secondary">
            {t("eyebrow")}
          </p>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-brand-primary sm:text-5xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-brand-text sm:text-xl lg:mx-0">
            {t("subtitle")}
          </p>
          <div className="mt-10 flex justify-center sm:justify-center lg:justify-start">
            <a
              href={APP_URL}
              className="inline-flex items-center justify-center rounded-md bg-brand-primary px-6 py-4 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary-dark sm:py-3"
            >
              {t("primaryCta")}
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden="true">
          <div className="relative aspect-[2500/1525] w-full overflow-hidden rounded-2xl shadow-lg">
            <Image
              src="/images/hero/innbit-hero-bg.webp"
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 560px, 90vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
