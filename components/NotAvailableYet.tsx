/**
 * Generic "not available yet" state, reused wherever content exists for
 * some countries/regions but not others (e.g. `content/countries.ts`'
 * `available: false` entries). Kept intentionally plain so it reads
 * clearly regardless of where it's dropped in.
 */
export function NotAvailableYet({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div className="rounded-lg border border-dashed border-brand-border bg-brand-surface px-6 py-10 text-center">
      <p className="text-base font-semibold text-brand-primary-dark">{title}</p>
      <p className="mt-2 text-sm text-brand-text">{message}</p>
    </div>
  );
}
