import { useEffect, useRef, useState } from 'react';

const number = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });

/** Starts false and turns true once the element scrolls into view (at once with reduced motion). */
const useSeen = () => {
  const ref = useRef(null);
  const [isSeen, setIsSeen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsSeen(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsSeen(true);
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, isSeen];
};

/**
 * A small chart of published figures. `bars` compares values; `share` splits one whole.
 * Values are printed beside every bar, so the chart never carries information alone.
 */
const EvidenceChart = ({ chart, citation }) => {
  const [ref, isSeen] = useSeen();
  const max = Math.max(...chart.items.map((item) => item.value));
  const total = chart.items.reduce((sum, item) => sum + item.value, 0);

  return (
    <figure ref={ref} className="m-0 rounded-xl border border-line bg-mist p-6 sm:p-8">
      <figcaption>
        <p className="font-display text-lg font-semibold">{chart.title}</p>
        <p className="mt-1 text-sm text-muted">{chart.unit}</p>
      </figcaption>

      {chart.kind === 'share' ? (
        <div className="mt-8">
          <div aria-hidden="true" className="flex h-4 overflow-hidden rounded-full bg-line">
            {chart.items.map((item, index) => (
              <span
                key={item.label}
                className={`h-full origin-left transition-transform duration-1000 ease-soft ${index === 0 ? 'bg-gradient-to-r from-brand-glow to-brand' : 'bg-transparent'} ${isSeen ? 'scale-x-100' : 'scale-x-0'}`}
                style={{ width: `${(item.value / total) * 100}%` }}
              />
            ))}
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {chart.items.map((item, index) => (
              <li key={item.label} className="flex items-center gap-3 text-sm">
                <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${index === 0 ? 'bg-brand' : 'bg-line ring-1 ring-muted/30'}`} />
                <span className="font-display text-2xl font-semibold tabular-nums">{number.format(item.value)}</span>
                <span className="text-muted">{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ul className="mt-8 space-y-5">
          {chart.items.map((item, index) => (
            <li key={item.label}>
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="text-muted">{item.label}</span>
                <span className="font-display text-xl font-semibold tabular-nums">{number.format(item.value)}</span>
              </div>
              <div aria-hidden="true" className="mt-2 h-3 overflow-hidden rounded-full bg-line">
                <span
                  className={`block h-full origin-left rounded-full bg-gradient-to-r from-brand-glow to-brand transition-transform duration-1000 ease-soft ${isSeen ? 'scale-x-100' : 'scale-x-0'}`}
                  style={{ width: `${(item.value / max) * 100}%`, transitionDelay: `${index * 120}ms` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-6 border-t border-line pt-4 text-xs leading-5 text-muted">
        {chart.note} {citation}
      </p>
    </figure>
  );
};

export default EvidenceChart;
