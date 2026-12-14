import type { ReactNode } from "react";

type LegalSection = {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
};

type LegalContentProps = {
  title: string;
  intro: string;
  /** Optional callout shown between the intro and the sections - used by
      the terms page to flag that its content is carried over verbatim
      from the live site's original hardware-business terms. */
  note?: string;
  sections: LegalSection[];
  /** Extra content rendered after the sections, e.g. the cookies page's
      "Manage cookie settings" button. */
  children?: ReactNode;
};

/**
 * Shared layout for the legal pages (imprint, terms, privacy, cookies):
 * a heading, a short intro, an optional callout note, and a list of named
 * sections (each with a heading, paragraphs and/or a bullet list) - real
 * content pulled from the live innbit.io site rather than a single flat
 * placeholder paragraph.
 */
export function LegalContent({ title, intro, note, sections, children }: LegalContentProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-8 lg:px-10">
      <h1 className="text-3xl font-bold text-brand-primary">{title}</h1>
      <p className="mt-4 text-base text-brand-text">{intro}</p>

      {note && (
        <p className="mt-4 rounded-lg border border-brand-border bg-brand-surface p-4 text-sm italic text-brand-text">
          {note}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-8 border-t border-brand-border pt-8">
        {sections.map((section, index) => (
          <section key={section.heading ?? index}>
            {section.heading && (
              <h2 className="text-lg font-semibold text-brand-primary-dark">
                {section.heading}
              </h2>
            )}
            {section.paragraphs && section.paragraphs.length > 0 && (
              <div className={`flex flex-col gap-2 ${section.heading ? "mt-2" : ""}`}>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-sm text-brand-text">
                    {paragraph}
                  </p>
                ))}
              </div>
            )}
            {section.bullets && section.bullets.length > 0 && (
              <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-sm text-brand-text">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {children}
    </div>
  );
}
