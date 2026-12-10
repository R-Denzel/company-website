import { useState } from 'react';
import { ArrowLeft, CalendarCheck2, Check, Clock, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { addDays, dateKey, employees, photos, services, studio } from './data';
import { clock, employeeOf, freeSlots, isFull, longDate, money, serviceOf } from './schedule';
import { addBooking, useDiary } from './store';
import { Avatar, Card, input, primaryButton, quietButton, SafeImage } from './ui';

const STEPS = ['Service', 'Specialist', 'Date and time', 'Your details', 'Review'];
const EMPTY = { serviceId: null, employeeId: null, date: null, start: null, name: '', phone: '', email: '', payment: 'At the studio' };

const choice = (selected) => `w-full rounded-2xl border p-4 text-left transition-colors ${selected ? 'border-be-rose bg-be-blush/50' : 'border-be-line bg-paper hover:border-be-charcoal/40'}`;

const Customer = () => {
  const diary = useDiary();
  const now = new Date();
  const today = dateKey(now);
  const [booking, setBooking] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(null);
  const [error, setError] = useState('');

  const service = serviceOf(booking.serviceId);
  const employee = employeeOf(booking.employeeId);
  const dates = Array.from({ length: 14 }, (unused, index) => addDays(today, index));
  const limit = diary.limits?.[booking.employeeId] || 0;
  const slotsOn = (date) => freeSlots(diary.appointments, { employeeId: booking.employeeId, date, duration: service.duration, today, now: now.getHours() * 60 + now.getMinutes(), limit });
  const fullOn = (date) => isFull(diary.appointments, { employeeId: booking.employeeId, date, limit });

  const update = (change, next) => {
    setBooking((value) => ({ ...value, ...change }));
    setError('');
    if (next !== undefined) setStep(next);
  };

  const confirm = () => {
    const appointment = addBooking(booking);
    if (!appointment) {
      setError('That time has just been taken. Please choose another.');
      update({ start: null });
      setStep(2);
      return;
    }
    setDone(appointment);
  };

  if (done) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-800"><CalendarCheck2 aria-hidden="true" className="h-7 w-7" /></span>
        <h2 className="mt-4 font-elegant text-3xl font-semibold">You’re booked in</h2>
        <p className="mt-2 text-sm text-be-smoke">This is a simulated booking. No message is sent and nothing is charged.</p>
        <dl className="mt-5 space-y-2 rounded-2xl bg-be-cream p-4 text-left text-sm">
          {[['Service', serviceOf(done.serviceId).name], ['With', employeeOf(done.employeeId).name], ['When', `${longDate(done.date)} at ${clock(done.start)}`], ['Price', money(done.price)], ['Reference', done.id.slice(-6).toUpperCase()]].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4"><dt className="text-be-smoke">{label}</dt><dd className="text-right font-semibold">{value}</dd></div>
          ))}
        </dl>
        <p className="mt-5 text-sm font-semibold">Now follow your booking to the other side:</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Link to="/work/bookease/demo/business" className={primaryButton}>See it as the owner</Link>
          <Link to={`/work/bookease/demo/employee?as=${done.employeeId}`} className={quietButton}>Open {employeeOf(done.employeeId).name}’s day</Link>
          <button type="button" className={quietButton} onClick={() => { setDone(null); setBooking(EMPTY); setStep(0); }}>Book another</button>
        </div>
      </Card>
    );
  }

  const slots = step === 2 && booking.date ? slotsOn(booking.date) : [];

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
      {/* On a phone the studio profile steps below the form once booking starts. */}
      <aside className={`min-w-0 space-y-4 ${step > 0 ? 'order-last lg:order-none' : ''}`}>
        <Card className="overflow-hidden !p-0">
          <SafeImage photo={photos.interior} width={700} eager className="h-32 w-full lg:h-52" />
          <div className="p-5">
            <h2 className="font-elegant text-2xl font-semibold">{studio.name}</h2>
            <p className="text-sm font-semibold text-be-rose">{studio.line}</p>
            <p className="mt-2 text-sm text-be-smoke">{studio.about}</p>
            <p className="mt-3 flex items-center gap-2 text-sm"><MapPin aria-hidden="true" className="h-4 w-4 text-be-rose" />{studio.location}</p>
            <p className="mt-1 flex items-center gap-2 text-sm"><Clock aria-hidden="true" className="h-4 w-4 text-be-rose" />Daily, {clock(studio.open)} to {clock(studio.close)}</p>
          </div>
        </Card>
        {service && (
          <Card className="text-sm">
            <p className="font-semibold">Your booking</p>
            <p className="mt-2">{service.name} · {service.duration} min</p>
            {employee && <p className="text-be-smoke">with {employee.name}</p>}
            {booking.start !== null && <p className="text-be-smoke">{longDate(booking.date)}, {clock(booking.start)}</p>}
            <p className="mt-2 font-elegant text-2xl font-semibold">{money(service.price)}</p>
          </Card>
        )}
      </aside>

      <Card className="min-w-0 sm:!p-7">
        <ol className="flex gap-1.5" aria-label="Booking steps">
          {STEPS.map((label, index) => (
            <li key={label} aria-current={index === step ? 'step' : undefined} className="flex-1">
              <span className={`block h-1.5 rounded-full ${index <= step ? 'bg-be-rose' : 'bg-be-line'}`} />
              <span className={`mt-1.5 hidden text-xs sm:block ${index === step ? 'font-semibold' : 'text-be-smoke'}`}>{label}</span>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex items-center gap-2">
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} aria-label="Back" className="grid h-10 w-10 place-items-center rounded-full hover:bg-be-blush">
              <ArrowLeft aria-hidden="true" className="h-5 w-5" />
            </button>
          )}
          <h3 className="font-elegant text-2xl font-semibold">{['Choose a service', 'Choose your specialist', 'Pick a date and time', 'Your details', 'Review and confirm'][step]}</h3>
        </div>
        {error && <p role="alert" className="mt-3 rounded-xl bg-be-blush px-4 py-3 text-sm font-semibold text-be-rose">{error}</p>}

        {step === 0 && (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {services.map((entry) => (
              <li key={entry.id}>
                <button type="button" aria-pressed={entry.id === booking.serviceId} onClick={() => update({ serviceId: entry.id, employeeId: null, start: null }, 1)} className={`${choice(entry.id === booking.serviceId)} h-full`}>
                  <span className="block font-semibold">{entry.name}</span>
                  <span className="mt-1 block text-sm text-be-smoke">{entry.blurb}</span>
                  <span className="mt-3 flex justify-between text-sm"><span className="font-semibold">{money(entry.price)}</span><span className="text-be-smoke">{entry.duration} min</span></span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {step === 1 && (
          <ul className="mt-4 space-y-3">
            {employees.filter((entry) => entry.services.includes(booking.serviceId)).map((entry) => (
              <li key={entry.id}>
                <button type="button" aria-pressed={entry.id === booking.employeeId} onClick={() => update({ employeeId: entry.id, start: null, date: null }, 2)} className={`${choice(entry.id === booking.employeeId)} flex items-center gap-4`}>
                  <Avatar name={entry.name} className="h-12 w-12 text-base" />
                  <span>
                    <span className="block font-semibold">{entry.name}</span>
                    <span className="block text-sm text-be-rose">{entry.role}</span>
                    <span className="block text-sm text-be-smoke">{entry.bio}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {step === 2 && service && employee && (
          <>
            <div className="mt-4 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Date">
              {dates.map((date) => {
                const open = slotsOn(date).length;
                return (
                  <button key={date} type="button" disabled={!open} aria-pressed={booking.date === date} onClick={() => update({ date, start: null })} className={`min-w-[4.5rem] shrink-0 rounded-2xl border px-3 py-2 text-center disabled:opacity-35 ${booking.date === date ? 'border-be-charcoal bg-be-charcoal text-paper' : 'border-be-line bg-paper'}`}>
                    <span className="block text-xs">{date === today ? 'Today' : longDate(date, { weekday: 'short' })}</span>
                    <span className="block font-elegant text-2xl font-semibold">{Number(date.slice(8))}</span>
                    <span className="block text-xs">{fullOn(date) ? 'Full' : longDate(date, { month: 'short' })}</span>
                  </button>
                );
              })}
            </div>
            {dates.some(fullOn) && <p className="mt-2 text-sm text-be-rose">{employee.name} takes up to {limit} booking{limit === 1 ? '' : 's'} a day. Please choose a day that isn’t marked Full.</p>}
            {!booking.date && <p className="mt-4 text-sm text-be-smoke">Select a date to see {employee.name}’s free times.</p>}
            {booking.date && (
              <>
                <p className="mt-4 text-sm text-be-smoke">Times {employee.name} can fit all {service.duration} minutes:</p>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5" role="group" aria-label="Time">
                  {slots.map((start) => (
                    <button key={start} type="button" aria-pressed={booking.start === start} onClick={() => update({ start }, 3)} className={`h-11 rounded-xl border text-sm font-semibold ${booking.start === start ? 'border-be-rose bg-be-rose text-paper' : 'border-be-line bg-paper hover:border-be-charcoal'}`}>
                      {clock(start)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {step === 3 && (
          <form className="mt-4 max-w-md space-y-4" onSubmit={(event) => { event.preventDefault(); setStep(4); }}>
            <p className="text-sm text-be-smoke">Demo only: made-up details are fine. They stay in your browser.</p>
            <label className="block text-sm font-semibold">Full name
              <input required pattern=".*\S.*" maxLength={60} autoComplete="off" value={booking.name} onChange={(event) => update({ name: event.target.value })} className={input} placeholder="Jane Nakato" />
            </label>
            <label className="block text-sm font-semibold">Phone number
              <input required type="tel" pattern="[0-9+ ]{7,18}" title="Digits, spaces and + only" autoComplete="off" value={booking.phone} onChange={(event) => update({ phone: event.target.value })} className={input} placeholder="+256 700 000 000" />
            </label>
            <label className="block text-sm font-semibold">Email <span className="font-normal text-be-smoke">(optional)</span>
              <input type="email" maxLength={80} autoComplete="off" value={booking.email} onChange={(event) => update({ email: event.target.value })} className={input} placeholder="jane@example.com" />
            </label>
            <button type="submit" className={primaryButton}>Review booking</button>
          </form>
        )}

        {step === 4 && service && employee && booking.start !== null && (
          <div className="mt-4 max-w-md">
            <dl className="divide-y divide-be-line text-sm">
              {[['Service', service.name], ['Duration', `${service.duration} minutes`], ['With', `${employee.name}, ${employee.role}`], ['When', `${longDate(booking.date)} at ${clock(booking.start)}`], ['Name', booking.name], ['Phone', booking.phone], ['Price', money(service.price)]].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5"><dt className="text-be-smoke">{label}</dt><dd className="text-right font-semibold">{value}</dd></div>
              ))}
            </dl>
            <fieldset className="mt-4">
              <legend className="text-sm font-semibold">Payment (simulated)</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {['At the studio', 'Mobile money (demo)'].map((method) => (
                  <button key={method} type="button" aria-pressed={booking.payment === method} onClick={() => update({ payment: method })} className={`${choice(booking.payment === method)} !p-3 text-sm font-semibold`}>{method}</button>
                ))}
              </div>
            </fieldset>
            <button type="button" onClick={confirm} className={`${primaryButton} mt-5 w-full`}><Check aria-hidden="true" className="h-4 w-4" />Confirm demo booking</button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Customer;
