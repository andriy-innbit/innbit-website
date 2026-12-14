import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";

// innbit GmbH's real contact details and social profiles (from the live
// innbit.io footer) - a dedicated "/contact" page added no value over
// just putting this directly in the footer, next to the social icons,
// so that page was removed in favour of this.
const CONTACT_EMAIL = "office@innbit.io";
const CONTACT_PHONE = "+43 512 205420444";
const CONTACT_ADDRESS = "Amraser Straße 85, 6020 Innsbruck, Austria";

const SOCIAL_LINKS = [
  {
    key: "linkedin",
    href: "https://www.linkedin.com/company/innbit-io/",
    icon: (
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5.001 2.5 2.5 0 0 1 0-5ZM3 9.98h3.96V21H3V9.98Zm6.5 0h3.8v1.51h.05c.53-1 1.82-2.06 3.75-2.06 4.01 0 4.75 2.64 4.75 6.08V21h-3.96v-4.9c0-1.17-.02-2.68-1.63-2.68-1.63 0-1.88 1.27-1.88 2.59V21H9.5V9.98Z" />
    ),
  },
  {
    key: "instagram",
    href: "https://www.instagram.com/innbit.io/",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" />
        <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" />
        <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
      </>
    ),
  },
  {
    key: "youtube",
    href: "https://www.youtube.com/@innbit",
    icon: (
      <>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" />
        <path d="M10.3 9.3v5.4l4.7-2.7-4.7-2.7Z" fill="currentColor" stroke="none" />
      </>
    ),
  },
] as const;

const LEGAL_LINKS = [
  { key: "imprint", href: "/imprint" as const },
  { key: "terms", href: "/terms" as const },
  { key: "privacy", href: "/privacy" as const },
  { key: "cookies", href: "/cookies" as const },
];

export async function Footer() {
  const t = await getTranslations("footer");
  const tLinks = await getTranslations("footer.links");
  const tMeta = await getTranslations("metadata");

  return (
    <footer className="bg-brand-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-8 sm:py-16 md:grid-cols-3 lg:px-10 lg:py-20">
        <div className="flex flex-col items-start gap-4">
          <Image
            src="/images/brand/innbit-logo-white.png"
            alt="innbit"
            width={600}
            height={122}
            className="h-8 w-auto"
          />
          <p className="max-w-xs text-sm text-white/80">{tMeta("tagline")}</p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white/60">
            {t("contactHeading")}
          </h2>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm text-white">
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline">
                {CONTACT_EMAIL}
              </a>
            </li>
            <li>
              <a href={`tel:${CONTACT_PHONE.replace(/\s/g, "")}`} className="hover:underline">
                {CONTACT_PHONE}
              </a>
            </li>
            <li className="text-white/80">{CONTACT_ADDRESS}</li>
          </ul>

          <h2 className="mt-6 text-sm font-semibold uppercase tracking-wide text-white/60">
            {t("socialHeading")}
          </h2>
          <ul className="mt-4 flex items-center gap-3">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.key}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t(`social.${social.key}`)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
                    {social.icon}
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label={t("navAriaLabel")}>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white/60">
            {t("legalHeading")}
          </h2>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm text-white">
            {LEGAL_LINKS.map((link) => (
              <li key={link.key}>
                <Link href={link.href} className="hover:underline">
                  {tLinks(link.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10 px-4 py-6 text-center text-xs text-white/60 sm:px-8 lg:px-10">
        {t("copyright", { year: new Date().getFullYear() })}
      </div>
    </footer>
  );
}
