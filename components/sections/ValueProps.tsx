import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

// Order matches the issue's suggested list: equipment, compliance/disposal,
// multi-practice/multi-user, GDPR-compliant cloud - each key below matches
// a `sections.valueProps.items.*` message key.
const ITEM_KEYS = ["equipment", "compliance", "multiPractice", "cloud"] as const;

// Each tile gets its own icon and a distinct accent color (cycling through
// the brand palette) so the grid reads as four distinct capabilities
// instead of four identical gray cards.
const ITEM_STYLE: Record<
  (typeof ITEM_KEYS)[number],
  { badge: string; icon: ReactNode }
> = {
  equipment: {
    badge: "bg-brand-primary/10 text-brand-primary",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 3h6v4H9zM5 7h14l-1 13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 7Zm3 4v6m4-6v6m4-6v6"
      />
    ),
  },
  compliance: {
    badge: "bg-brand-secondary/10 text-brand-secondary",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75 11.25 15 15 9.75M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z"
      />
    ),
  },
  multiPractice: {
    badge: "bg-brand-accent/20 text-brand-primary-dark",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
      />
    ),
  },
  cloud: {
    badge: "bg-brand-primary/10 text-brand-primary",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.332-7.257 3 3 0 0 0-3.758-3.848 5.25 5.25 0 0 0-10.233 2.33A4.502 4.502 0 0 0 2.25 15Z"
      />
    ),
  },
};

/**
 * Four short value-proposition tiles summarising why a practice would use
 * innbit, shown right below the hero. Mobile-first: a single column that
 * grows into a 2x2 (then 4-across) grid as the viewport widens.
 */
export async function ValueProps() {
  const t = await getTranslations("sections.valueProps");

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-brand-primary sm:text-3xl">
            {t("heading")}
          </h2>
          <p className="mt-4 text-base text-brand-text sm:text-lg">
            {t("subheading")}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ITEM_KEYS.map((key) => (
            <div
              key={key}
              className="rounded-xl border border-brand-border bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-lg ${ITEM_STYLE[key].badge}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  className="h-6 w-6"
                  aria-hidden="true"
                >
                  {ITEM_STYLE[key].icon}
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-brand-primary">
                {t(`items.${key}.title`)}
              </h3>
              <p className="mt-2 text-sm text-brand-text">
                {t(`items.${key}.description`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
