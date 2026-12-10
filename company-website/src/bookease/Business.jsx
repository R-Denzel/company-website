import { useState } from 'react';
import { CalendarDays, LayoutDashboard, Scissors, Search, Users, UsersRound } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import AppointmentDetails from './AppointmentDetails';
import Calendar from './Calendar';
import DayLimit from './DayLimit';
import { dateKey, employees, services } from './data';
import { clock, longDate, money, serviceOf, summarise } from './schedule';
import { customerOf, useDiary } from './store';
import { Avatar, Card, input, Modal, StatusPill } from './ui';

const VIEWS = [
  ['overview', 'Overview', LayoutDashboard],
  ['calendar', 'Calendar', CalendarDays],
  ['customers', 'Customers', Users],
  ['team', 'Team', UsersRound],
  ['services', 'Services', Scissors],
];

const Stat = ({ label, value, hint }) => (
  <Card className="!p-4">
    <p className="text-sm text-be-smoke">{label}</p>
    <p className="mt-1 font-elegant text-2xl font-semibold sm:text-3xl">{value}</p>
    <p className="mt-1 text-xs text-be-smoke">{hint}</p>
  </Card>
);

/** Fourteen days of completed-service revenue, one bar a day. */
const RevenueChart = ({ days }) => {
  const [active, setActive] = useState(days.length - 1);
  const top = Math.max(...days.map((day) => day.value), 1);
  return (
    <Card>
      <h3 className="font-elegant text-2xl font-semibold">Revenue, last 14 days</h3>
      <p className="text-sm text-be-smoke" aria-live="polite">{longDate(days[active].date)}: <span className="font-semibold text-be-charcoal">{money(days[active].value)}</span></p>
      <div className="mt-4 flex h-44 items-end gap-1 border-b border-be-line sm:gap-2">
        {days.map((day, index) => (
          <button key={day.date} type="button" onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => setActive(index)} aria-label={`${longDate(day.date)}: ${money(day.value)}`} className="flex h-full flex-1 items-end">
            <span style={{ height: `${(day.value / top) * 100}%` }} className={`w-full rounded-t-md transition-colors ${index === active ? 'bg-be-rose' : 'bg-be-rose/35'}`} />
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-be-smoke">
        <span>{longDate(days[0].date, { day: 'numeric', month: 'short' })}</span>
        <span>Today</span>
      </div>
    </Card>
  );
};

const Row = ({ entry, onOpen, showDate }) => {
  const diary = useDiary();
  const customer = customerOf(diary, entry.customerId);
  return (
    <li>
      <button type="button" onClick={() => onOpen(entry.id)} className="flex w-full items-center gap-3 py-3 text-left hover:bg-be-cream/60">
        <span className="w-14 shrink-0 text-sm font-semibold">{clock(entry.start)}{showDate && <span className="block text-xs font-normal text-be-smoke">{longDate(entry.date, { day: 'numeric', month: 'short' })}</span>}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{customer.name}{entry.isNew && <span className="ml-2 rounded-full bg-be-champagne/25 px-2 py-0.5 text-xs text-be-bronze">New</span>}</span>
          <span className="block truncate text-xs text-be-smoke">{serviceOf(entry.serviceId).name} · {employees.find((person) => person.id === entry.employeeId).name}</span>
        </span>
        <StatusPill status={entry.status} />
      </button>
    </li>
  );
};

const Overview = ({ data, onOpen }) => {
  const diary = useDiary();
  // Bookings made in the demo stay listed whatever their status, so changes can be followed.
  const fresh = diary.appointments.filter((entry) => entry.isNew && entry.date > dateKey(new Date()));
  const comingUp = [...fresh, ...data.upcoming.filter((entry) => !entry.isNew)].slice(0, 8);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Revenue today" value={money(data.revenueToday)} hint="Completed services" />
        <Stat label="Revenue, 7 days" value={money(data.revenueWeek)} hint={`30 days: ${money(data.revenueMonth)}`} />
        <Stat label="Today’s bookings" value={data.todays.length} hint={`${data.completedToday} completed`} />
        <Stat label="Upcoming" value={data.upcoming.length} hint={`${data.pending} awaiting confirmation`} />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <RevenueChart days={data.daily} />
        <Card>
          <h3 className="font-elegant text-2xl font-semibold">Popular services</h3>
          <p className="text-sm text-be-smoke">Bookings in the last 30 days</p>
          <ul className="mt-4 space-y-3">
            {data.popular.map((service) => (
              <li key={service.id} className="text-sm">
                <span className="flex justify-between gap-3"><span>{service.name}</span><span className="font-semibold">{service.count}</span></span>
                <span className="mt-1 block h-2 rounded-full bg-be-cream"><span style={{ width: `${(service.count / Math.max(data.popular[0].count, 1)) * 100}%` }} className="block h-full rounded-full bg-be-champagne" /></span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="font-elegant text-2xl font-semibold">Today’s appointments</h3>
          <ul className="mt-2 max-h-96 divide-y divide-be-line overflow-y-auto">{data.todays.map((entry) => <Row key={entry.id} entry={entry} onOpen={onOpen} />)}</ul>
        </Card>
        <Card>
          <h3 className="font-elegant text-2xl font-semibold">Coming up</h3>
          <ul className="mt-2 max-h-96 divide-y divide-be-line overflow-y-auto">
            {comingUp.map((entry) => <Row key={entry.id} entry={entry} onOpen={onOpen} showDate />)}
          </ul>
        </Card>
        <Card>
          <h3 className="font-elegant text-2xl font-semibold">Team today</h3>
          <ul className="mt-3 space-y-3">
            {data.team.map((person) => (
              <li key={person.id} className="flex items-center gap-3 text-sm">
                <Avatar name={person.name} />
                <span className="flex-1"><span className="block font-semibold">{person.name}</span><span className="text-be-smoke">{person.role}</span></span>
                <span className="text-right"><span className="block font-semibold">{person.done}/{person.today} done</span><span className="text-xs text-be-smoke">{money(person.revenueMonth)} in 30 days</span></span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h3 className="font-elegant text-2xl font-semibold">Recent activity</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {diary.activity.slice(0, 6).map((entry) => <li key={entry.id} className="rounded-xl bg-be-cream px-3 py-2">{entry.text}</li>)}
            {!diary.activity.length && <li className="text-be-smoke">Bookings and status changes you make in this demo appear here.</li>}
          </ul>
          <p className="mt-4 text-sm text-be-smoke">{data.customers} customers on record · {data.returning} have visited more than once</p>
        </Card>
      </div>
    </div>
  );
};

const Customers = ({ onOpen }) => {
  const diary = useDiary();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const history = (id) => diary.appointments.filter((entry) => entry.customerId === id).sort((a, b) => (a.date === b.date ? b.start - a.start : a.date < b.date ? 1 : -1));
  const list = diary.customers.filter((entry) => `${entry.name} ${entry.phone}`.toLowerCase().includes(search.toLowerCase()));
  const customer = selected && customerOf(diary, selected);
  return (
    <Card>
      <h3 className="font-elegant text-2xl font-semibold">Customers</h3>
      <label className="relative mt-2 block max-w-sm">
        <span className="sr-only">Search customers</span>
        <Search aria-hidden="true" className="absolute left-3 top-1/2 mt-0.5 h-4 w-4 -translate-y-1/2 text-be-smoke" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or phone" className={`${input} !pl-10`} />
      </label>
      <ul className="mt-3 grid gap-x-6 md:grid-cols-2">
        {list.map((entry) => {
          const done = history(entry.id).filter((item) => item.status === 'completed');
          return (
            <li key={entry.id} className="border-b border-be-line">
              <button type="button" onClick={() => setSelected(entry.id)} className="flex w-full items-center gap-3 py-3 text-left">
                <Avatar name={entry.name} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{entry.name}</span><span className="block text-xs text-be-smoke">{entry.phone}</span></span>
                <span className="text-right text-xs text-be-smoke"><span className="block text-sm font-semibold text-be-charcoal">{money(done.reduce((sum, item) => sum + item.price, 0))}</span>{done.length} visits</span>
              </button>
            </li>
          );
        })}
      </ul>
      {!list.length && <p className="py-6 text-sm text-be-smoke">No customers match that search.</p>}
      {customer && (
        <Modal title={customer.name} onClose={() => setSelected(null)}>
          <p className="text-sm text-be-smoke">{customer.phone}{customer.email && ` · ${customer.email}`}</p>
          <ul className="mt-3 divide-y divide-be-line">
            {history(customer.id).slice(0, 8).map((entry) => <Row key={entry.id} entry={entry} showDate onOpen={(id) => { setSelected(null); onOpen(id); }} />)}
          </ul>
        </Modal>
      )}
    </Card>
  );
};

const Team = ({ data }) => {
  const [selected, setSelected] = useState(null);
  const person = data.team.find((entry) => entry.id === selected);
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {data.team.map((entry) => (
        <Card key={entry.id} className="text-center">
          <Avatar name={entry.name} className="mx-auto h-20 w-20 text-2xl" />
          <h3 className="mt-3 font-elegant text-2xl font-semibold">{entry.name}</h3>
          <p className="text-sm text-be-rose">{entry.role}</p>
          <button type="button" onClick={() => setSelected(entry.id)} className="mt-4 rounded-full border border-be-line px-4 py-2 text-sm font-semibold hover:border-be-charcoal">View profile</button>
          <div className="mt-4 border-t border-be-line pt-4"><DayLimit person={entry} /></div>
        </Card>
      ))}
      {person && (
        <Modal title={person.name} onClose={() => setSelected(null)}>
          <p className="font-semibold text-be-rose">{person.role}</p>
          <p className="mt-1 text-sm">{person.bio}</p>
          <p className="mt-3 text-sm font-semibold">Services</p>
          <p className="text-sm text-be-smoke">{person.services.map((id) => serviceOf(id).name).join(', ')}</p>
          <p className="mt-3 text-sm">Today: {person.done} of {person.today} completed<br />Revenue, last 30 days: <span className="font-semibold">{money(person.revenueMonth)}</span></p>
        </Modal>
      )}
    </div>
  );
};

const Services = ({ data }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {services.map((service) => (
      <Card key={service.id}>
        <h3 className="font-elegant text-2xl font-semibold">{service.name}</h3>
        <p className="mt-1 text-sm text-be-smoke">{service.blurb}</p>
        <p className="mt-4 flex justify-between text-sm font-semibold"><span>{money(service.price)}</span><span>{service.duration} min</span></p>
        <p className="mt-2 text-xs text-be-smoke">Offered by {employees.filter((person) => person.services.includes(service.id)).map((person) => person.name).join(', ')} · {data.popular.find((entry) => entry.id === service.id).count} bookings in 30 days</p>
      </Card>
    ))}
  </div>
);

const Business = () => {
  const diary = useDiary();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(null);
  const view = VIEWS.some(([id]) => id === params.get('view')) ? params.get('view') : 'overview';
  const data = summarise(diary, dateKey(new Date()));

  return (
    <div className="grid gap-4 lg:grid-cols-[12rem_1fr]">
      <nav aria-label="Dashboard sections" className="flex min-w-0 gap-1 overflow-x-auto lg:flex-col">
        {VIEWS.map(([id, label, icon]) => {
          const Icon = icon;
          return (
          <button key={id} type="button" aria-current={view === id ? 'page' : undefined} onClick={() => setParams({ view: id }, { replace: true })} className={`flex h-11 shrink-0 items-center gap-2.5 rounded-full px-4 text-sm font-semibold ${view === id ? 'bg-be-charcoal text-paper' : 'hover:bg-be-blush'}`}>
            <Icon aria-hidden="true" className="h-4 w-4" />{label}
          </button>
          );
        })}
      </nav>
      <div className="min-w-0">
        {view === 'overview' && <Overview data={data} onOpen={setOpen} />}
        {view === 'calendar' && <Calendar onOpen={setOpen} />}
        {view === 'customers' && <Customers onOpen={setOpen} />}
        {view === 'team' && <Team data={data} />}
        {view === 'services' && <Services data={data} />}
      </div>
      {open && <AppointmentDetails id={open} role="owner" onClose={() => setOpen(null)} />}
    </div>
  );
};

export default Business;
