/**
 * Top-level site navigation. Step 2 added the country-specific "disposal"
 * page, step 3 adds the "pricing" page; the rest of the full nav
 * (products, compliance, etc.) is built out in a later step.
 */
export type NavItem = {
  /** Key into the `nav` message namespace, e.g. "home" -> nav.home */
  key: "home" | "disposal" | "pricing";
  /** Locale-relative href, passed through the i18n-aware `Link`. */
  href: string;
};

export const primaryNavItems: NavItem[] = [
  { key: "home", href: "/" },
  { key: "disposal", href: "/disposal" },
  { key: "pricing", href: "/pricing" },
];
