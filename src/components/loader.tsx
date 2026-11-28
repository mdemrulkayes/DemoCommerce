/**
 * Storefront loader: the tracked "MAISON" wordmark fades in letter by letter
 * over a hairline that sweeps across. Pure CSS (see globals.css `.loader-*`),
 * theme-aware, and static under prefers-reduced-motion.
 */
const WORD = "MAISON".split("");

export function Loader({
  label = "Loading",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div role="status" aria-live="polite" className={`loader ${className}`}>
      <p className="loader-mark" aria-hidden>
        {WORD.map((ch, i) => (
          <span key={i} style={{ animationDelay: `${i * 120}ms` }}>
            {ch}
          </span>
        ))}
      </p>
      <span className="loader-line" aria-hidden />
      <span className="sr-only">{label}</span>
    </div>
  );
}

/** Fills a page/section area while its data loads. */
export function SectionLoader({ label, minHeight = "20rem" }: { label?: string; minHeight?: string }) {
  return (
    <div className="container-page flex items-center justify-center" style={{ minHeight }}>
      <Loader label={label} />
    </div>
  );
}
