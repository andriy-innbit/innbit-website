import type { AppLanguage } from "@/lib/i18n/routing";

/**
 * A piece of text provided separately for every supported *language*
 * ("de"/"en"), not for every combined country+language routing locale.
 * Country-specific differences (e.g. Austria vs. Germany's disposal
 * process) are modeled as separate entries in a content array instead of
 * extra keys here - see `content/countries.ts`.
 */
export type Localized<T = string> = Record<AppLanguage, T>;
