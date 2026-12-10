import { ArrowRight, BarChart3, CalendarDays, CalendarRange, CircleCheck, CreditCard, FileText, Globe, Package, Users, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import usePageMotion from '../hooks/usePageMotion';
import useSeo from '../hooks/useSeo';
import { photos } from '../bookease/data';
import Mark from '../bookease/Mark';
import { SafeImage } from '../bookease/ui';

const solid = 'group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-ink px-6 font-semibold text-paper transition-colors hover:bg-brand-deep';
const heading = 'font-elegant text-[clamp(2.25rem,4.6vw,3.5rem)] font-semibold leading-[1.05]';

const BUSINESSES = [
  ['Hair salons', 'Stylists, chairs and long appointments in one diary.', photos.hair],
  ['Nail technicians', 'Sets, refills and nail art timed correctly.', photos.nails],
  ['Makeup artists', 'Bridal and event bookings without the message threads.', photos.makeup],
  ['Barbershops', 'Quick turnarounds and a favourite barber for regulars.', photos.barber],
  ['Spas and wellness', 'Longer treatments and calm, unhurried scheduling.', photos.spa],
  ['Photography studios', 'Sessions, studio time and deposits in order.', photos.studio],
];

const PROBLEMS = [
  ['Appointment confusion', 'One shared diary, so everyone sees the same day.'],
  ['Missed bookings', 'Every appointment has a status, from pending to completed.'],
  ['Scheduling conflicts', 'Only times that fit the whole service can be booked.'],
  ['Manual admin', 'Revenue, customers and popular services add themselves up.'],
];

// `demo` marks what visitors can try today; the rest is planned.
const FEATURES = [
  [Globe, 'Online booking', 'Clients choose a service, person and time themselves.', true],
  [UsersRound, 'Employee scheduling', 'Each team member sees and manages their own day.', true],
  [CalendarDays, 'Business calendar', 'Day, week and month views of every booking.', true],
  [Users, 'Customer management', 'Contacts, visit history and spend per client.', true],
  [BarChart3, 'Revenue analytics', 'Daily revenue and the services that earn it.', true],
  [CreditCard, 'Payment tracking', 'What is due and what is paid. Simulated in this demo.', true],
  [Package, 'Inventory management', 'Polish, gel and supplies with low-stock alerts.', false],
  [FileText, 'Business reports', 'Monthly summaries you can export and share.', false],
];

const JOURNEYS = [
  ['For your customers', ['Open your booking page', 'Pick a service and a specialist', 'Choose a free time', 'Receive their confirmation']],
  ['For your business', ['The booking appears in your calendar', 'Your team member sees it on their day', 'They mark arrival, start and completion', 'Your revenue and records update']],
];

/** A still picture of the dashboard, for the hero. */
const Mockup = () => (
  <div aria-hidden="true" className="relative mx-auto w-full max-w-xl pb-16 text-ink sm:pb-20">
    <SafeImage photo={photos.closeup} width={900} eager className="ml-auto aspect-[4/5] w-3/5 rounded-[2rem]" />
    <div className="absolute bottom-0 left-0 w-[88%] rounded-3xl border border-line bg-paper p-4 shadow-[0_40px_80px_-40px_rgba(9,4,37,0.45)] sm:p-5">
      <div className="flex items-center justify-between"><Mark className="scale-90 origin-left" /><span className="rounded-full bg-brand-pale px-2.5 py-1 text-xs font-semibold text-brand-deep">Sample</span></div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[['Today', 'UGX 245k'], ['Bookings', '9'], ['Upcoming', '23']].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-mist p-3"><p className="text-xs text-muted">{label}</p><p className="font-elegant text-lg font-semibold sm:text-2xl">{value}</p></div>
        ))}
      </div>
      <div className="mt-3 flex h-20 items-end gap-1.5">
        {[42, 58, 35, 70, 52, 88, 64, 76, 50, 95, 68, 82].map((height, index) => <span key={index} style={{ height: `${height}%` }} className={`flex-1 rounded-t ${index === 9 ? 'bg-brand-deep' : 'bg-brand-pale'}`} />)}
      </div>
      <ul className="mt-3 space-y-2 text-xs sm:text-sm">
        {[['09:00', 'Acrylic extensions · Sarah', 'Completed'], ['11:30', 'Gel polish · Michelle', 'Arrived']].map(([time, text, status]) => (
          <li key={time} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2"><span className="font-semibold">{time}</span><span className="min-w-0 flex-1 truncate">{text}</span><span className="text-muted">{status}</span></li>
        ))}
      </ul>
    </div>
  </div>
);

const BookEase = () => {
  const motion = usePageMotion();
  useSeo('BookEase, product concept', 'BookEase is a proposed booking and business management platform for salons, nail technicians, barbershops, spas and studios. Try the interactive demo.');
  const contact = { enquiry: { service: 'BookEase', message: 'Hello, I would like to talk about BookEase for my business.' } };

  return (
    <div ref={motion} className="bg-paper text-ink">
      <section className="on-ink logo-ground relative text-paper">
        <div className="shell grid items-center gap-12 py-12 sm:py-20 lg:grid-cols-2">
        <div>
          <Mark onDark />
          <p className="mt-2 text-sm font-semibold text-brand-light">Smart Booking. Better Business.</p>
          <h1 data-split className="mt-6 font-elegant text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[0.98]">Your Business. Beautifully Organised.</h1>
          <p className="mt-6 max-w-xl text-lg text-muted-invert">Manage bookings, employees, customers and everyday business operations from one intelligent platform.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/work/bookease/demo" className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-paper px-6 font-semibold text-ink transition-colors hover:bg-brand-pale">Explore the Demo<ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></Link>
            <a href="#how-it-works" className="inline-flex min-h-12 items-center justify-center rounded-full border border-paper/30 px-6 font-semibold transition-colors hover:border-paper">See How It Works</a>
          </div>
          <p className="mt-6 max-w-xl rounded-2xl border border-paper/15 bg-paper/5 px-4 py-3 text-sm text-muted-invert">
            <span className="font-semibold text-paper">Product concept and demonstration.</span> BookEase is not yet commercially available. It is planned for Uganda and Kenya first, with room to grow internationally.
          </p>
        </div>
        <Mockup />
        </div>
        <div aria-hidden="true" className="streak" />
      </section>

      <section aria-labelledby="who-title" className="bg-paper">
        <div className="shell section">
          <h2 id="who-title" className={heading}>Made for appointment businesses</h2>
          <p className="mt-3 max-w-2xl text-muted">An all-in-one platform proposed for salons, nail technicians, makeup artists, barbershops, spas and others who work by appointment.</p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BUSINESSES.map(([name, text, picture]) => (
              <li key={name} data-fade className="group overflow-hidden rounded-3xl border border-line bg-mist">
                <div className="aspect-[4/3] overflow-hidden"><SafeImage photo={picture} width={700} className="h-full w-full transition-transform duration-700 ease-soft group-hover:scale-105" /></div>
                <div className="p-5"><h3 className="font-elegant text-2xl font-semibold">{name}</h3><p className="mt-1 text-sm text-muted">{text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="why-title" className="shell section split">
        <div>
          <h2 id="why-title" className={heading}>Less juggling, fewer empty chairs</h2>
          <p className="mt-4 max-w-xl text-muted">Bookings arrive by call, text and walk-in, then live in a notebook or someone’s memory. BookEase is designed to put them in one place and cut the confusion, missed visits, clashes and paperwork that follow.</p>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2">
          {PROBLEMS.map(([problem, answer]) => (
            <div key={problem} data-fade className="rounded-3xl bg-brand-pale/60 p-5">
              <dt className="font-elegant text-2xl font-semibold">{problem}</dt>
              <dd className="mt-2 flex gap-2 text-sm"><CircleCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep" />{answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="features-title" className="bg-paper">
        <div className="shell section">
          <h2 id="features-title" className={heading}>What BookEase brings together</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(([icon, name, text, demo]) => {
              const Icon = icon;
              return (
              <li key={name} data-fade className="rounded-3xl border border-line p-5">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mist text-brand-deep"><Icon aria-hidden="true" className="h-5 w-5" /></span>
                <h3 className="mt-4 font-elegant text-2xl font-semibold">{name}</h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
                <p className={`mt-3 text-xs font-semibold ${demo ? 'text-brand-deep' : 'text-brand-deep'}`}>{demo ? 'In the demo' : 'Planned'}</p>
              </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="how-it-works" aria-labelledby="how-title" className="shell scroll-mt-24 section">
        <h2 id="how-title" className={heading}>How it works</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {JOURNEYS.map(([title, steps]) => (
            <div key={title} data-fade className="rounded-3xl border border-line bg-paper p-6">
              <h3 className="flex items-center gap-2 font-elegant text-2xl font-semibold"><CalendarRange aria-hidden="true" className="h-5 w-5 text-brand-deep" />{title}</h3>
              <ol className="mt-5 space-y-4">
                {steps.map((step, index) => (
                  <li key={step} className="flex items-center gap-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-pale font-semibold text-brand-deep">{index + 1}</span>{step}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <div className="mt-8"><Link to="/work/bookease/demo" className={solid}>Explore Interactive Demo<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></div>
      </section>

      <section aria-labelledby="cta-title" className="shell pb-16 sm:pb-24">
        <div className="rounded-[2rem] bg-ink px-6 py-12 text-center text-paper sm:px-12 [&_:focus-visible]:outline-brand-light">
          <h2 id="cta-title" className={`${heading} mx-auto max-w-3xl`}>Ready to simplify the way you manage your business?</h2>
          <p className="mx-auto mt-4 max-w-xl text-paper/75">Tell us how your bookings work today. It will help shape what BookEase becomes.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/contact" state={contact} className="inline-flex min-h-12 items-center rounded-full bg-brand-light px-6 font-semibold text-ink hover:bg-paper">Contact FutureTech Africa</Link>
            <Link to="/work/bookease/demo" className="inline-flex min-h-12 items-center rounded-full border border-paper/40 px-6 font-semibold hover:border-paper">Try the demo</Link>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted">
          Photographs from Unsplash by {[...new Set(Object.values(photos).map((entry) => entry.credit))].join(', ')}. People pictured are not BookEase users or members of The Glow Studio.
        </p>
      </section>
    </div>
  );
};

export default BookEase;
