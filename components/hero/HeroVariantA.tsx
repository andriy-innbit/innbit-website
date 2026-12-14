import { getTranslations } from "next-intl/server";

const APP_URL = "https://app.innbit.io";

/**
 * Hero direction A: centered copy over a full-bleed, brand-tinted
 * illustration, single primary CTA. No real innbit marketing photography
 * exists in this sandbox, so the background is a clean gradient + abstract
 * blob illustration built from the real brand colors instead of a stock
 * photo.
 */
export async function HeroVariantA() {
  const t = await getTranslations("home.heroA");

  return (
    <section className="relative overflow-hidden bg-brand-primary text-white">
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="heroA-glow-1" cx="20%" cy="20%" r="60%">
            <stop offset="0%" stopColor="var(--color-brand-accent)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--color-brand-accent)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="heroA-glow-2" cx="80%" cy="70%" r="55%">
            <stop offset="0%" stopColor="var(--color-brand-secondary)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--color-brand-secondary)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="600" fill="url(#heroA-glow-1)" />
        <rect width="800" height="600" fill="url(#heroA-glow-2)" />
      </svg>

      <div className="relative mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-28">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-white/80">
          {t("eyebrow")}
        </p>
        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg font-medium text-white/90 sm:text-xl">
          {t("subtitle")}
        </p>
        <div className="mt-10">
          <a
            href={APP_URL}
            className="inline-flex w-full items-center justify-center rounded-md bg-white px-6 py-4 text-base font-semibold text-brand-primary shadow-sm transition-colors hover:bg-white/90 sm:w-auto sm:py-3"
          >
            {t("cta")}
          </a>
        </div>
      </div>
    </section>
  );
}
