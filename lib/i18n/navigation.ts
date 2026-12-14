import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Locale-aware wrappers around Next.js' navigation APIs: `Link` automatically
// prefixes hrefs with the current locale (e.g. `/products` -> `/en/products`).
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
