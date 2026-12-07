import { AudioLines, BookOpen, CalendarClock, CircleCheck, CircleDashed, Headset, KeyRound, PhoneCall, Workflow } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import CallToAction from '../components/CallToAction';
import Headline from '../components/Headline';
import VoiceConsole from '../components/voicebridge/VoiceConsole';
import usePageMotion from '../hooks/usePageMotion';
import useSeo from '../hooks/useSeo';
import { useMarket } from '../lib/preferences';

const steps = [
  {
    icon: AudioLines,
    title: 'Listens',
    text: 'Speech becomes text as the caller talks. Callers who prefer typing, or whose browser has no speech support, can type instead.',
  },
  {
    icon: BookOpen,
    title: 'Understands',
    text: 'Works out what the caller wants, answers only from the business’s approved information, and says so when it doesn’t know.',
  },
  {
    icon: Workflow,
    title: 'Acts',
    text: 'Collects the right details one at a time, confirms them, creates a structured lead and flags anything a person must handle.',
  },
];

const honesty = [
  {
    icon: CircleCheck,
    title: 'Working in this demo',
    items: [
      'Speaking to the assistant through your microphone, in Chrome, Edge and Safari',
      'Spoken replies through your browser’s voice',
      'Typing instead of speaking, in any browser',
      'Conversations in English or Kiswahili, with natural pauses to think or breathe',
      'Questions, follow-ups and context across the conversation',
      'Urgent-concern routing and requests for a person',
      'A live lead record and an end-of-call summary',
    ],
  },
  {
    icon: CircleDashed,
    title: 'Simulated',
    items: [
      'The three businesses and everything they offer are fictional',
      'No phone call is placed: the “call” runs in your browser',
      'No appointment, reservation or callback is actually booked',
      'Lead records exist only on this page and disappear when you leave',
    ],
  },
  {
    icon: KeyRound,
    title: 'Needs credentials or setup',
    items: [
      'An AI model for open conversation: built in, switched on with a server-side API key',
      'A phone number and a voice provider for real calls',
      'Connections to your calendar, CRM, WhatsApp or email',
    ],
  },
];

const pathToProduction = [
  ['Phone line', 'A local number through a telephony provider such as Africa’s Talking or Twilio, so customers call the business as usual.'],
  ['Voice platform', 'A dedicated voice AI provider such as Vapi handles live call audio: low-latency speech recognition, natural voices and interruptions.'],
  ['Business knowledge', 'Your hours, services, prices and policies, approved by you, so the assistant never improvises.'],
  ['Integrations', 'Bookings go into your calendar or practice system, leads into your CRM, confirmations out by SMS, WhatsApp or email.'],
  ['Human handover', 'Live transfer to staff during working hours, and urgent alerts and callback lists after hours.'],
];

const StepIcon = ({ icon, className = 'h-5 w-5' }) => {
  const Icon = icon;
  return <Icon aria-hidden="true" className={className} />;
};

const VoiceBridge = () => {
  const motion = usePageMotion();
  const navigate = useNavigate();
  const market = useMarket();
  useSeo(
    'VoiceBridge AI receptionist demo',
    'Try VoiceBridge AI: an interactive AI voice receptionist that answers enquiries, collects details and prepares appointment requests.',
  );

  const discuss = () => navigate('/contact', { state: { enquiry: { market: market.code, service: 'VoiceBridge AI receptionist' } } });

  return (
    <div ref={motion}>
      <section className="on-ink logo-ground relative text-paper">
        <div className="shell pb-14 pt-14 sm:pb-16 sm:pt-20">
          <nav aria-label="Breadcrumb" data-fade className="text-sm text-muted-invert">
            <Link to="/work" className="text-link">Work</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <Link to="/work#voicebridge" className="text-link">Demonstrations</Link>
          </nav>
          <div data-fade className="mt-8 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-3 py-1 text-xs font-medium">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-light" />
              Live demonstration
            </span>
            <span className="rounded-full border border-paper/25 px-3 py-1 text-xs font-medium text-muted-invert">AI &amp; Business Automation</span>
          </div>
          <h1 data-split data-delay="0.1" className="mt-5 max-w-4xl text-heading">
            <span className="block text-brand-light">VoiceBridge AI</span>
            <Headline text="Your Intelligent Business Receptionist" />
          </h1>
          <p data-fade data-delay="0.15" className="mt-5 max-w-2xl text-lead text-muted-invert">
            Never miss an important enquiry. Meet an AI receptionist that helps your business respond, assist customers and manage everyday conversations.
          </p>
        </div>
        <div data-rule aria-hidden="true" className="streak" />
      </section>

      <section aria-label="Interactive demonstration" className="bg-mist">
        <div className="shell py-10 sm:py-14">
          <div data-fade className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-subheading">Talk to the receptionist</h2>
              <p className="mt-1 max-w-2xl text-muted">Pick a business, start the call and ask what a customer would. Watch the right-hand panel as the receptionist works.</p>
            </div>
          </div>
          <div data-fade>
            <VoiceConsole onDiscuss={discuss} />
          </div>
        </div>
      </section>

      <section className="shell section" aria-labelledby="how-heading">
        <div className="split mb-12">
          <h2 id="how-heading" data-split className="text-heading">How it works</h2>
          <p data-fade className="max-w-xl text-muted">
            Each reply is more than a sentence. Behind it, the receptionist classifies the request, looks up approved answers, captures details and prepares work for your team.
          </p>
        </div>
        <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
          {steps.map(({ icon, title, text }, index) => (
            <li key={title} data-fade className="bg-paper p-7">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-pale text-brand-deep">
                  <StepIcon icon={icon} />
                </span>
                <span className="font-display text-sm font-medium tabular-nums text-muted">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-6 text-subheading">{title}</h3>
              <p className="mt-2 leading-7 text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="shell border-t border-line section" aria-labelledby="real-heading">
        <div className="split mb-12">
          <h2 id="real-heading" data-split className="text-heading">What’s real in this demo</h2>
          <p data-fade className="max-w-xl text-muted">We’d rather you know exactly what you’re looking at.</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {honesty.map(({ icon, title, items }) => (
            <div key={title} data-fade className="rounded-xl border border-line p-6">
              <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold">
                <StepIcon icon={icon} className="h-5 w-5 text-brand-deep" />
                {title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {items.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-6 text-muted">
                    <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-brand" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="on-ink bg-ink text-paper" aria-labelledby="production-heading">
        <div className="shell section">
          <div className="split mb-12">
            <h2 id="production-heading" data-split className="text-heading"><Headline text="From demo to your phone line" /></h2>
            <div data-fade>
              <p className="max-w-xl text-muted-invert">
                The conversation design, knowledge and lead handling shown here carry over to a real deployment. A live line adds these pieces.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-invert">
                <span className="inline-flex items-center gap-2"><PhoneCall aria-hidden="true" className="h-4 w-4 text-brand-light" />Answers calls around the clock</span>
                <span className="inline-flex items-center gap-2"><CalendarClock aria-hidden="true" className="h-4 w-4 text-brand-light" />Books into your calendar</span>
                <span className="inline-flex items-center gap-2"><Headset aria-hidden="true" className="h-4 w-4 text-brand-light" />Hands over to your team</span>
              </div>
            </div>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-xl bg-ink-line sm:grid-cols-2 lg:grid-cols-5">
            {pathToProduction.map(([title, text], index) => (
              <li key={title} data-fade className="bg-ink-soft p-6">
                <span className="font-display text-sm font-medium tabular-nums text-brand-light">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-invert">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CallToAction title="Could your front desk use VoiceBridge?" text="Tell us how your business handles calls today, and we’ll show you what an AI receptionist could take on.">
        <Button size="lg" onClick={discuss}>Discuss your project</Button>
        <Button size="lg" variant="secondary" to="/work">Back to work</Button>
      </CallToAction>
    </div>
  );
};

export default VoiceBridge;
