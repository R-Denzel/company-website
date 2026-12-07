import { useEffect, useRef } from 'react';
import {
  BookOpen,
  CalendarClock,
  CircleHelp,
  Database,
  Headset,
  ListChecks,
  MessageSquareText,
  Phone,
  PhoneOff,
  ScanSearch,
  ShieldAlert,
  UserRoundCheck,
} from 'lucide-react';

const KINDS = {
  session: { icon: Phone, tone: 'text-brand-deep bg-brand-pale' },
  received: { icon: MessageSquareText, tone: 'text-muted bg-mist' },
  intent: { icon: ScanSearch, tone: 'text-brand-deep bg-brand-pale' },
  flow: { icon: ListChecks, tone: 'text-brand-deep bg-brand-pale' },
  knowledge: { icon: BookOpen, tone: 'text-brand-deep bg-brand-pale' },
  capture: { icon: UserRoundCheck, tone: 'text-ink bg-brand-pale' },
  action: { icon: CalendarClock, tone: 'text-paper bg-brand-deep' },
  record: { icon: Database, tone: 'text-paper bg-ink' },
  handover: { icon: Headset, tone: 'text-paper bg-ink' },
  guard: { icon: ShieldAlert, tone: 'text-paper bg-danger' },
  unknown: { icon: CircleHelp, tone: 'text-muted bg-mist' },
  closed: { icon: PhoneOff, tone: 'text-muted bg-mist' },
};

const timeOf = (at) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(at);

/** The steps the receptionist takes behind each reply, newest last. */
export const ActivityFeed = ({ events }) => {
  const list = useRef(null);

  useEffect(() => {
    const element = list.current;
    if (element) element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' });
  }, [events.length]);

  return (
    <section aria-labelledby="activity-heading" className="flex min-h-0 flex-col">
      <div className="flex items-center justify-between gap-3">
        <h3 id="activity-heading" className="font-display text-base font-semibold">Automation activity</h3>
        <span className="text-xs tabular-nums text-muted">{events.length} {events.length === 1 ? 'step' : 'steps'}</span>
      </div>
      <ol ref={list} className="mt-4 max-h-[19rem] min-h-[8rem] space-y-0 overflow-y-auto pr-1 [scrollbar-width:thin]">
        {events.length === 0 && (
          <li className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
            Start a call to see each step the receptionist takes.
          </li>
        )}
        {events.map((event, index) => {
          const kind = KINDS[event.kind] || KINDS.received;
          const Icon = kind.icon;
          return (
            <li key={`${event.at}-${index}`} className="rise-in relative flex gap-3 pb-4 last:pb-0">
              {index < events.length - 1 && <span aria-hidden="true" className="absolute left-[13px] top-7 h-[calc(100%-1.5rem)] w-px bg-line" />}
              <span className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full ${kind.tone}`}>
                <Icon aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-sm font-medium leading-5 text-ink">{event.title}</p>
                {event.detail && <p className="mt-0.5 break-words text-sm leading-5 text-muted">{event.detail}</p>}
                <p className="mt-0.5 text-[0.7rem] tabular-nums text-muted/80">{timeOf(event.at)}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

/** The structured lead the conversation produces. Demo data only: nothing is stored or sent. */
export const LeadRecord = ({ lead, scenario }) => {
  const fields = lead?.fields || scenario.leadFields.map(([key, label]) => ({ key, label, value: null }));
  const isCreated = lead?.recordStatus === 'Created';

  return (
    <section aria-labelledby="lead-heading" className="rounded-xl border border-line bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
        <div>
          <h3 id="lead-heading" className="font-display text-base font-semibold">Lead record</h3>
          <p className="text-xs text-muted">{lead?.recordId || 'Not created yet'} · demo data</p>
        </div>
        <div className="flex items-center gap-2">
          {lead?.priority === 'Urgent' && (
            <span className="rounded-full bg-danger px-2.5 py-0.5 text-xs font-medium text-paper">Urgent</span>
          )}
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${isCreated ? 'bg-ink text-paper' : 'border border-line text-muted'}`}>
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${isCreated ? 'bg-brand-light' : 'bg-muted/50'}`} />
            {isCreated ? 'Created' : 'Draft'}
          </span>
        </div>
      </div>
      <dl className="grid grid-cols-1 gap-x-6 px-5 py-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {fields.map((field) => (
          <div key={field.key} className="border-b border-line/70 py-2.5 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0 lg:[&:nth-last-child(2)]:border-b xl:[&:nth-last-child(2)]:border-b-0">
            <dt className="text-[0.7rem] uppercase tracking-[0.12em] text-muted">{field.label}</dt>
            <dd key={field.value || 'empty'} className={`mt-0.5 text-sm ${field.value && field.value !== 'Not provided' ? 'rise-in font-medium text-ink' : 'text-muted/70'}`}>
              {field.value || '—'}
            </dd>
          </div>
        ))}
      </dl>
      <div className="space-y-3 border-t border-line bg-mist/60 px-5 py-4 text-sm">
        <div>
          <p className="text-[0.7rem] uppercase tracking-[0.12em] text-muted">Conversation summary</p>
          <p className="mt-1 leading-6 text-ink">{lead?.summary || 'Builds as the conversation goes.'}</p>
        </div>
        <div>
          <p className="text-[0.7rem] uppercase tracking-[0.12em] text-muted">Follow-up status</p>
          <p className="mt-1 font-medium text-ink">{lead?.followUp || 'None required'}</p>
        </div>
      </div>
    </section>
  );
};
