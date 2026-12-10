import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { addDays, dateKey, employees, services, studio } from './data';
import { byTime, clock, employeeOf, freeSlots, isFull, longDate, serviceOf } from './schedule';
import { addBooking, customerOf, useDiary } from './store';
import { Card, input, Modal, primaryButton } from './ui';

const SLOT = 36; // pixels per half hour in the day view
const COLOURS = { sarah: 'border-be-rose bg-be-blush', michelle: 'border-be-champagne bg-amber-50', grace: 'border-emerald-600 bg-emerald-50' };

const monthStart = (key) => `${key.slice(0, 7)}-01`;
const weekStart = (key) => {
  const [year, month, day] = key.split('-').map(Number);
  return addDays(key, -((new Date(year, month - 1, day).getDay() + 6) % 7));
};
const shift = (key, view, direction) => {
  if (view === 'day') return addDays(key, direction);
  if (view === 'week') return addDays(key, 7 * direction);
  const [year, month] = key.split('-').map(Number);
  return dateKey(new Date(year, month - 1 + direction, 1));
};

const NewBooking = ({ date: initialDate, onClose }) => {
  const diary = useDiary();
  const now = new Date();
  const today = dateKey(now);
  const [form, setForm] = useState({ name: '', phone: '', serviceId: 'manicure', employeeId: 'sarah', date: initialDate < today ? today : initialDate, start: '' });
  const [error, setError] = useState('');
  const able = employees.filter((entry) => entry.services.includes(form.serviceId));
  const limit = diary.limits?.[form.employeeId] || 0;
  const slots = freeSlots(diary.appointments, { employeeId: form.employeeId, date: form.date, duration: serviceOf(form.serviceId).duration, today, now: now.getHours() * 60 + now.getMinutes(), limit });
  const start = slots.includes(Number(form.start)) ? Number(form.start) : slots[0];

  const set = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => {
      const next = { ...current, [field]: value };
      const allowed = employees.filter((entry) => entry.services.includes(next.serviceId));
      if (!allowed.some((entry) => entry.id === next.employeeId)) next.employeeId = allowed[0].id;
      return next;
    });
    setError('');
  };

  const submit = (event) => {
    event.preventDefault();
    if (addBooking({ ...form, start })) onClose();
    else setError('That time is no longer free.');
  };

  return (
    <Modal title="Add a booking" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3 text-sm font-semibold">
        <label className="block">Customer name<input required pattern=".*\S.*" maxLength={60} value={form.name} onChange={set('name')} className={input} placeholder="Walk-in customer" /></label>
        <label className="block">Phone<input required type="tel" pattern="[0-9+ ]{7,18}" value={form.phone} onChange={set('phone')} className={input} placeholder="+256 700 000 000" /></label>
        <label className="block">Service
          <select value={form.serviceId} onChange={set('serviceId')} className={input}>{services.map((entry) => <option key={entry.id} value={entry.id}>{entry.name} · {entry.duration} min</option>)}</select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">Specialist
            <select value={form.employeeId} onChange={set('employeeId')} className={input}>{able.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select>
          </label>
          <label className="block">Date<input required type="date" min={today} value={form.date} onChange={set('date')} className={input} /></label>
        </div>
        <label className="block">Time
          <select value={start ?? ''} onChange={set('start')} disabled={!slots.length} className={input}>
            {slots.length ? slots.map((slot) => <option key={slot} value={slot}>{clock(slot)}</option>) : <option value="">No free times</option>}
          </select>
        </label>
        {isFull(diary.appointments, { employeeId: form.employeeId, date: form.date, limit }) && <p className="text-be-rose">That day has reached the limit of {limit}. Pick another date.</p>}
        {error && <p role="alert" className="text-be-rose">{error}</p>}
        <button type="submit" disabled={start === undefined} className={`${primaryButton} w-full`}>Add booking</button>
      </form>
    </Modal>
  );
};

const Calendar = ({ onOpen }) => {
  const diary = useDiary();
  const today = dateKey(new Date());
  const [view, setView] = useState('day');
  const [date, setDate] = useState(today);
  const [adding, setAdding] = useState(false);
  const on = (day) => diary.appointments.filter((entry) => entry.date === day && entry.status !== 'cancelled').sort(byTime);

  const title = view === 'day' ? longDate(date, { weekday: 'long', day: 'numeric', month: 'long' })
    : view === 'week' ? `Week of ${longDate(weekStart(date), { day: 'numeric', month: 'long' })}`
      : longDate(date, { month: 'long', year: 'numeric' });

  const chip = (entry, extra = '') => (
    <button key={entry.id} type="button" onClick={() => onOpen(entry.id)} className={`block w-full overflow-hidden rounded-lg border-l-4 px-2 py-1 text-left text-xs ${COLOURS[entry.employeeId]} ${entry.status === 'completed' || entry.status === 'no-show' ? 'opacity-65' : ''} ${extra}`}>
      <span className="block truncate font-semibold">{clock(entry.start)} {customerOf(diary, entry.customerId).name}</span>
      <span className="block truncate">{serviceOf(entry.serviceId).name} · {employeeOf(entry.employeeId).name}</span>
    </button>
  );

  const hours = Array.from({ length: (studio.close - studio.open) / 60 }, (unused, index) => studio.open + index * 60);
  const gridStart = weekStart(monthStart(date));

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" aria-label="Previous" onClick={() => setDate(shift(date, view, -1))} className="grid h-10 w-10 place-items-center rounded-full border border-be-line"><ChevronLeft aria-hidden="true" className="h-4 w-4" /></button>
        <button type="button" aria-label="Next" onClick={() => setDate(shift(date, view, 1))} className="grid h-10 w-10 place-items-center rounded-full border border-be-line"><ChevronRight aria-hidden="true" className="h-4 w-4" /></button>
        <button type="button" onClick={() => setDate(today)} className="h-10 rounded-full border border-be-line px-4 text-sm font-semibold">Today</button>
        <h3 className="mr-auto font-elegant text-2xl font-semibold" aria-live="polite">{title}</h3>
        <div role="group" aria-label="Calendar view" className="flex rounded-full border border-be-line p-0.5">
          {['day', 'week', 'month'].map((entry) => (
            <button key={entry} type="button" aria-pressed={view === entry} onClick={() => setView(entry)} className={`h-9 rounded-full px-4 text-sm font-semibold capitalize ${view === entry ? 'bg-be-charcoal text-paper' : ''}`}>{entry}</button>
          ))}
        </div>
        <button type="button" onClick={() => setAdding(true)} className={primaryButton}><Plus aria-hidden="true" className="h-4 w-4" />Add booking</button>
      </div>

      {view === 'day' && (
        <div className="mt-4 overflow-x-auto" data-lenis-prevent-horizontal>
          <div className="grid min-w-[34rem] grid-cols-[3.5rem_repeat(3,1fr)] gap-x-2">
            <span />
            {employees.map((entry) => <p key={entry.id} className="pb-2 text-center text-sm font-semibold">{entry.name}</p>)}
            <div>{hours.map((hour) => <p key={hour} style={{ height: SLOT * 2 }} className="border-t border-be-line pt-0.5 text-xs text-be-smoke">{clock(hour)}</p>)}</div>
            {employees.map((employee) => (
              <div key={employee.id} className="relative bg-be-cream/60">
                {hours.map((hour) => <div key={hour} style={{ height: SLOT * 2 }} className="border-t border-be-line" />)}
                {on(date).filter((entry) => entry.employeeId === employee.id).map((entry) => (
                  <div key={entry.id} className="absolute inset-x-0.5" style={{ top: ((entry.start - studio.open) / 30) * SLOT + 1, height: (entry.duration / 30) * SLOT - 2 }}>
                    {chip(entry, 'h-full !py-0.5 leading-tight')}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'week' && (
        <div className="mt-4 grid gap-3 md:grid-cols-7 md:gap-2">
          {Array.from({ length: 7 }, (unused, index) => addDays(weekStart(date), index)).map((day) => (
            <div key={day} className={`rounded-xl p-2 ${day === today ? 'bg-be-blush/50' : 'bg-be-cream/60'}`}>
              <button type="button" onClick={() => { setDate(day); setView('day'); }} className="mb-2 w-full text-left text-sm font-semibold">{longDate(day, { weekday: 'short', day: 'numeric' })}</button>
              <div className="space-y-1.5">
                {on(day).map((entry) => chip(entry))}
                {!on(day).length && <p className="text-xs text-be-smoke">No bookings</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === 'month' && (
        <div className="mt-4 grid grid-cols-7 gap-1 text-center">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <p key={day} className="text-xs font-semibold text-be-smoke">{day}</p>)}
          {Array.from({ length: 42 }, (unused, index) => addDays(gridStart, index)).map((day) => {
            const count = on(day).length;
            const inMonth = day.slice(0, 7) === date.slice(0, 7);
            return (
              <button key={day} type="button" onClick={() => { setDate(day); setView('day'); }} aria-label={`${longDate(day)}: ${count} bookings`} className={`flex min-h-16 flex-col items-center justify-between rounded-xl border p-1.5 ${day === today ? 'border-be-rose' : 'border-be-line'} ${inMonth ? 'bg-paper' : 'bg-be-cream text-be-smoke'}`}>
                <span className="text-sm font-semibold">{Number(day.slice(8))}</span>
                {count > 0 && <span className="rounded-full bg-be-blush px-2 text-xs font-semibold text-be-rose">{count}<span className="hidden sm:inline"> booked</span></span>}
              </button>
            );
          })}
        </div>
      )}

      {view !== 'month' && (
        <p className="mt-4 flex flex-wrap gap-4 text-xs text-be-smoke">
          {employees.map((entry) => <span key={entry.id} className="inline-flex items-center gap-1.5"><span className={`h-3 w-3 rounded-sm border-l-4 ${COLOURS[entry.id]}`} />{entry.name}</span>)}
        </p>
      )}
      {adding && <NewBooking date={date} onClose={() => setAdding(false)} />}
    </Card>
  );
};

export default Calendar;
