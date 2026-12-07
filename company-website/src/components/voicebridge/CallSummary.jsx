import { useEffect, useRef } from 'react';
import { ArrowRight, CircleCheck, CircleDot, RotateCcw } from 'lucide-react';

import { formatDuration } from '../../voicebridge/format.js';

const List = ({ title, items, icon, empty, tone }) => {
  const Icon = icon;
  return (
  <div>
    <h4 className="text-[0.7rem] uppercase tracking-[0.14em] text-muted-invert">{title}</h4>
    {items.length ? (
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-6">
            <Icon aria-hidden="true" className={`mt-1 h-4 w-4 shrink-0 ${tone}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="mt-3 text-sm text-muted-invert">{empty}</p>
    )}
  </div>
  );
};

/** What a receptionist hands the team when the call ends. */
const CallSummary = ({ report, scenario, onRestart, onDiscuss }) => {
  const heading = useRef(null);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <div className="rise-in flex h-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-brand-light">Call summary</p>
          <h3 ref={heading} tabIndex={-1} className="mt-2 font-display text-2xl font-semibold outline-none">{report.reason}</h3>
          <p className="mt-1 text-sm text-muted-invert">{scenario.business.name} · {report.recordId ? `Lead ${report.recordId}` : 'No lead record created'}</p>
        </div>
        {report.priority === 'Urgent' && <span className="rounded-full bg-danger px-3 py-1 text-xs font-medium text-paper">Urgent</span>}
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-xl bg-ink-line">
        {[
          ['Duration', formatDuration(report.duration)],
          ['Details captured', String(report.collected.length)],
          ['Actions completed', String(report.completed.length)],
        ].map(([term, value]) => (
          <div key={term} className="bg-ink-soft px-4 py-3">
            <dt className="text-[0.7rem] uppercase tracking-[0.12em] text-muted-invert">{term}</dt>
            <dd className="mt-1 font-display text-xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-5 text-sm leading-6 text-muted-invert">{report.summary}</p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <h4 className="text-[0.7rem] uppercase tracking-[0.14em] text-muted-invert">Information collected</h4>
          {report.collected.length ? (
            <dl className="mt-3 space-y-2 text-sm">
              {report.collected.map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-x-4 border-b border-ink-line pb-2">
                  <dt className="text-muted-invert">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-3 text-sm text-muted-invert">No personal details were collected.</p>
          )}
        </div>
        <div className="space-y-6">
          <List title="Actions completed" items={report.completed} icon={CircleCheck} tone="text-brand-light" empty="No actions were needed." />
          <List title="Outstanding actions" items={report.outstanding} icon={CircleDot} tone="text-brand" empty="Nothing outstanding." />
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-ink-line bg-paper/[0.04] p-4">
        <p className="text-[0.7rem] uppercase tracking-[0.14em] text-muted-invert">Recommended next step</p>
        <p className="mt-1 leading-6">{report.nextStep}</p>
      </div>

      <p className="mt-4 text-xs leading-5 text-muted-invert">
        This was a demonstration. No call was placed, nothing was booked and no data left your browser{' '}
        except through the optional AI service, when one is configured.
      </p>

      <div className="mt-auto flex flex-wrap gap-3 pt-6">
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-brand to-brand-light px-5 text-sm font-medium text-ink transition-colors duration-300 hover:from-brand-light"
        >
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          Start another demonstration
        </button>
        <button
          type="button"
          onClick={onDiscuss}
          className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-paper/35 px-5 text-sm font-medium text-paper transition-colors duration-300 hover:border-paper"
        >
          Discuss VoiceBridge for your business
          <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
};

export default CallSummary;
