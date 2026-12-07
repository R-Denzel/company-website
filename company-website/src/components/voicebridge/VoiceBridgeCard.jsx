import { ArrowRight, Headset, ListChecks, Mic } from 'lucide-react';
import { Link } from 'react-router-dom';

// A still voice print for the card; it sways gently where motion is allowed.
const BARS = [10, 18, 26, 16, 34, 48, 30, 56, 72, 44, 64, 86, 58, 92, 70, 100, 76, 94, 62, 84, 52, 70, 40, 58, 30, 44, 22, 32, 16, 24, 12, 18];

/** Featured card for the VoiceBridge AI demonstration on the Work page: a calm, light panel. */
const VoiceBridgeCard = () => (
  <Link
    to="/work/voicebridge"
    className="group relative grid overflow-hidden rounded-2xl border border-brand-pale bg-brand-pale/40 text-ink outline-none ring-brand ring-offset-2 transition-colors duration-500 hover:bg-brand-pale/60 focus-visible:ring-2 lg:grid-cols-[1.1fr_1fr]"
  >
    <div className="relative p-7 sm:p-10">
      <div className="flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-paper px-3 py-1 text-xs font-medium">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
          Live demonstration
        </span>
        <span className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-medium text-muted">AI &amp; Business Automation</span>
      </div>
      <h3 className="mt-8 font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-none tracking-tight">VoiceBridge AI</h3>
      <p className="mt-2 font-display text-lg text-brand-deep">Intelligent Voice Receptionist</p>
      <p className="mt-5 max-w-lg leading-7 text-muted">
        An AI-powered receptionist that helps businesses answer enquiries, manage customer interactions and automate routine front-desk operations.
      </p>
      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
        <li className="inline-flex items-center gap-2"><Mic aria-hidden="true" className="h-4 w-4 text-brand-deep" />Speak or type</li>
        <li className="inline-flex items-center gap-2"><ListChecks aria-hidden="true" className="h-4 w-4 text-brand-deep" />Live lead capture</li>
        <li className="inline-flex items-center gap-2"><Headset aria-hidden="true" className="h-4 w-4 text-brand-deep" />Human handover</li>
      </ul>
      <span className="mt-8 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-ink px-6 font-medium text-paper transition-colors duration-300 group-hover:bg-brand-deep">
        Experience the Demo
        <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-500 ease-soft group-hover:-rotate-45" />
      </span>
    </div>

    <div aria-hidden="true" className="relative flex items-center justify-center px-7 pb-10 lg:px-10 lg:pb-0">
      <div className="w-full max-w-md rounded-2xl border border-line bg-paper p-6 shadow-[0_24px_60px_-36px_rgba(9,4,37,0.35)]">
        <div className="flex items-center justify-between text-xs text-muted">
          <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-brand" />Listening</span>
          <span className="tabular-nums">00:42</span>
        </div>
        <div className="mt-6 flex h-24 items-center justify-between gap-[3px]">
          {BARS.map((height, index) => (
            <span
              key={index}
              className="voice-bar w-full rounded-full bg-brand/70"
              style={{ height: `${height}%`, animationDelay: `${(index % 8) * 90}ms` }}
            />
          ))}
        </div>
        <div className="mt-6 space-y-2 text-sm">
          <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-mist px-3 py-2">Which day would suit you best?</p>
          <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand-pale px-3 py-2">Tomorrow morning, please.</p>
        </div>
      </div>
    </div>
  </Link>
);

export default VoiceBridgeCard;
