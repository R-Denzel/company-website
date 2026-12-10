import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppointmentDetails from './AppointmentDetails';
import DayLimit from './DayLimit';
import { dateKey, employees } from './data';
import { byTime, clock, longDate, money, serviceOf } from './schedule';
import { customerOf, setStatus, useDiary } from './store';
import { Avatar, Card, primaryButton, quietButton, StatusPill } from './ui';

const NEXT = {
  pending: ['arrived', 'Mark as arrived'],
  confirmed: ['arrived', 'Mark as arrived'],
  arrived: ['in-progress', 'Start service'],
  'in-progress': ['completed', 'Complete service'],
};

const Appointment = ({ entry, showDate, onOpen }) => {
  const diary = useDiary();
  const customer = customerOf(diary, entry.customerId);
  const service = serviceOf(entry.serviceId);
  // Today's visits can be moved along, and so can bookings made in the demo, whatever their date.
  const next = (!showDate || entry.isNew) && NEXT[entry.status];
  return (
    <li className="rounded-2xl border border-be-line bg-paper p-4">
      <div className="flex flex-wrap items-start gap-3">
        <p className="w-16 font-elegant text-2xl font-semibold">{clock(entry.start)}</p>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{customer.name}{entry.isNew && <span className="ml-2 rounded-full bg-be-champagne/25 px-2 py-0.5 text-xs text-be-bronze">New booking</span>}</p>
          <p className="text-sm text-be-smoke">{service.name} · {service.duration} min · {money(entry.price)}</p>
          <p className="text-sm text-be-smoke">{showDate ? longDate(entry.date) : customer.phone}</p>
          {entry.movedFrom && <p className="text-xs font-semibold text-be-bronze">Moved from {longDate(entry.movedFrom)}</p>}
        </div>
        <StatusPill status={entry.status} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {next && <button type="button" onClick={() => setStatus(entry.id, next[0])} className={primaryButton}>{next[1]}</button>}
        <button type="button" onClick={() => onOpen(entry.id)} className={quietButton}>View details</button>
      </div>
    </li>
  );
};

const Employee = () => {
  const diary = useDiary();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(null);
  const person = employees.find((entry) => entry.id === params.get('as')) || employees[0];
  const today = dateKey(new Date());
  const mine = diary.appointments.filter((entry) => entry.employeeId === person.id && entry.status !== 'cancelled').sort(byTime);
  const todays = mine.filter((entry) => entry.date === today);
  const later = mine.filter((entry) => entry.date > today);
  // New and moved bookings stay visible even when they are weeks away.
  const changed = (entry) => entry.isNew || entry.movedFrom;
  const upcoming = [...later.filter(changed), ...later.filter((entry) => !changed(entry)).slice(0, 5)].sort(byTime);

  return (
    <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
      <aside className="space-y-4">
        <Card className="text-center">
          <Avatar name={person.name} className="mx-auto h-20 w-20 text-2xl" />
          <h2 className="mt-3 font-elegant text-3xl font-semibold">{person.name}</h2>
          <p className="text-sm font-semibold text-be-rose">{person.role}</p>
          <p className="mt-2 text-sm text-be-smoke">{person.bio}</p>
          <p className="mt-3 text-sm">{todays.filter((entry) => entry.status === 'completed').length} of {todays.length} done today</p>
        </Card>
        <Card>
          <DayLimit key={person.id} person={person} />
        </Card>
        <Card className="!p-3">
          <p className="px-1 text-xs font-semibold text-be-smoke">View the demo as</p>
          <div className="mt-2 grid grid-cols-3 gap-1">
            {employees.map((entry) => (
              <button key={entry.id} type="button" aria-pressed={entry.id === person.id} onClick={() => setParams({ as: entry.id }, { replace: true })} className={`h-10 rounded-full text-sm font-semibold ${entry.id === person.id ? 'bg-be-charcoal text-paper' : 'hover:bg-be-blush'}`}>{entry.name}</button>
            ))}
          </div>
        </Card>
      </aside>
      <div className="space-y-6">
        <section aria-labelledby="today-title">
          <h3 id="today-title" className="font-elegant text-2xl font-semibold">Today, {longDate(today)}</h3>
          <ul className="mt-3 space-y-3">{todays.map((entry) => <Appointment key={entry.id} entry={entry} onOpen={setOpen} />)}</ul>
          {!todays.length && <p className="mt-3 text-sm text-be-smoke">Nothing booked today.</p>}
        </section>
        <section aria-labelledby="next-title">
          <h3 id="next-title" className="font-elegant text-2xl font-semibold">Upcoming</h3>
          <ul className="mt-3 space-y-3">{upcoming.map((entry) => <Appointment key={entry.id} entry={entry} showDate onOpen={setOpen} />)}</ul>
        </section>
      </div>
      {open && <AppointmentDetails id={open} role="employee" onClose={() => setOpen(null)} />}
    </div>
  );
};

export default Employee;
