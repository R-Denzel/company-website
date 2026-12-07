import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BedDouble, BriefcaseBusiness, Clock, Info, Keyboard, Mic, MicOff, Phone, PhoneOff, SendHorizontal, Stethoscope, Volume2, VolumeX } from 'lucide-react';
import { ENGINE_LABELS } from '../../voicebridge/engine/index.js';
import { ASSISTANT_NAME, scenarios } from '../../voicebridge/scenarios.js';
import { LANGUAGES, localizeScenario } from '../../voicebridge/language.js';
import useVoiceSession from '../../voicebridge/useVoiceSession.js';
import { ActivityFeed, LeadRecord } from './AutomationPanel';
import { formatDuration } from '../../voicebridge/format.js';
import CallSummary from './CallSummary';
import Waveform from './Waveform';

const SCENARIO_ICONS = { clinic: Stethoscope, hotel: BedDouble, business: BriefcaseBusiness };

const STATUS = {
  idle: { label: 'Ready', caption: 'Start a call to talk to the receptionist.' },
  connecting: { label: 'Connecting', caption: 'Connecting the call…' },
  speaking: { label: 'Speaking', caption: `${ASSISTANT_NAME} is speaking. Tap the microphone to interrupt.` },
  listening: { label: 'Listening', caption: 'Listening. Take your time, then pause or tap the microphone when you’re done.' },
  thinking: { label: 'Thinking', caption: 'Understanding your request…' },
  waiting: { label: 'Your turn', caption: 'Tap the microphone and speak, or type below.' },
  ended: { label: 'Call ended', caption: 'Call ended.' },
};

const dotTone = {
  listening: 'bg-brand-light animate-pulse',
  speaking: 'bg-brand animate-pulse',
  thinking: 'bg-brand-pale animate-pulse',
  connecting: 'bg-brand-pale animate-pulse',
  waiting: 'bg-brand-light',
  ended: 'bg-muted-invert',
  idle: 'bg-muted-invert',
};

/** The whole interactive demonstration: business switcher, call, automation and summary. */
const VoiceConsole = ({ onDiscuss }) => {
  const session = useVoiceSession();
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [language, setLanguage] = useState('en');
  const [draft, setDraft] = useState('');
  const transcriptEnd = useRef(null);
  const input = useRef(null);
  const inputId = useId();
  const scenario = scenarios.find((item) => item.id === scenarioId);
  const spokenScenario = useMemo(() => localizeScenario(scenario, language), [scenario, language]);
  const { status, isLive, support, mode } = session;
  const info = STATUS[status];
  const canSpeak = support.recognition && support.secure;

  useEffect(() => {
    transcriptEnd.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [session.transcript.length, session.interim]);

  useEffect(() => {
    if (isLive && mode === 'text' && status === 'waiting') input.current?.focus({ preventScroll: true });
  }, [isLive, mode, status]);

  const chooseScenario = (id) => {
    if (isLive) return;
    session.reset();
    setScenarioId(id);
  };

  const chooseLanguage = (id) => {
    if (isLive) return;
    session.reset();
    setLanguage(id);
  };

  const submit = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !isLive || status === 'thinking') return;
    setDraft('');
    session.sendText(text);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_30px_80px_-40px_rgba(9,4,37,0.35)]">
      {/* Business switcher */}
      <div className="flex flex-col gap-4 border-b border-line px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div role="radiogroup" aria-label="Demonstration business" className="grid grid-cols-3 gap-1 rounded-xl bg-mist p-1">
          {scenarios.map((item) => {
            const Icon = SCENARIO_ICONS[item.id];
            const isActive = item.id === scenarioId;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                disabled={isLive && !isActive}
                onClick={() => chooseScenario(item.id)}
                title={isLive && !isActive ? 'End the call to switch business' : undefined}
                className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors duration-300 ease-soft disabled:cursor-not-allowed disabled:opacity-45 sm:px-4 ${
                  isActive ? 'bg-paper text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                <Icon aria-hidden="true" className={`hidden h-4 w-4 shrink-0 min-[400px]:block ${isActive ? 'text-brand-deep' : ''}`} />
                <span className="truncate sm:hidden">{item.label.split(' ')[0]}</span>
                <span className="hidden truncate sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>
        <div role="radiogroup" aria-label="Conversation language" className="grid grid-cols-2 gap-1 rounded-xl bg-mist p-1 lg:w-56">
          {LANGUAGES.map((item) => {
            const isActive = item.id === language;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                lang={item.id}
                disabled={isLive && !isActive}
                onClick={() => chooseLanguage(item.id)}
                title={isLive && !isActive ? 'End the call to switch language' : undefined}
                className={`min-h-11 rounded-lg px-3 text-sm font-medium transition-colors duration-300 ease-soft disabled:cursor-not-allowed disabled:opacity-45 ${
                  isActive ? 'bg-paper text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${session.engineKind === 'remote' ? 'bg-brand' : 'bg-ink'}`} />
            {ENGINE_LABELS[session.engineKind]}
          </span>
          <span>Fictional business · nothing is booked or sent</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        {/* The call */}
        <div className="on-ink logo-ground relative flex min-h-[38rem] flex-col p-5 text-paper sm:p-7">
          {status === 'ended' && session.report ? (
            <CallSummary report={session.report} scenario={scenario} onRestart={session.reset} onDiscuss={onDiscuss} />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full border border-paper/15 bg-ink-soft">
                    <img src="/favicon.svg" alt="" className="h-6 w-6" />
                    {isLive && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-ink bg-brand-light" />}
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold leading-tight">{ASSISTANT_NAME}</p>
                    <p className="text-sm text-muted-invert">VoiceBridge AI receptionist · {scenario.business.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-paper/15 bg-paper/[0.06] px-3 py-1 text-xs font-medium">
                    <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dotTone[status]}`} />
                    {info.label}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm tabular-nums text-muted-invert" aria-label={`Call time ${formatDuration(session.elapsed)}`}>
                    <Clock aria-hidden="true" className="h-4 w-4" />
                    {formatDuration(session.elapsed)}
                  </span>
                </div>
              </div>

              <div className="mt-6 h-28 sm:h-32">
                <Waveform status={status} mic={session.mic} lastWord={session.lastWord} interim={session.interim} />
              </div>
              <p className="mt-2 min-h-6 text-center text-sm text-muted-invert" aria-live="polite">{info.caption}</p>

              {status === 'idle' ? (
                <div className="mt-6 flex flex-1 flex-col items-center justify-center text-center">
                  <p className="text-xs uppercase tracking-[0.16em] text-brand-light">{scenario.business.kind} · {scenario.business.location}</p>
                  <h3 className="mt-3 font-display text-2xl font-semibold">{scenario.business.name}</h3>
                  <ul className="mx-auto mt-4 flex max-w-lg flex-wrap justify-center gap-2">
                    {scenario.capabilities.map((capability) => (
                      <li key={capability} className="rounded-full border border-paper/15 px-3 py-1 text-xs text-muted-invert">{capability}</li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => session.start(scenario, canSpeak ? 'voice' : 'text', language)}
                      className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-brand to-brand-light px-6 text-base font-medium text-ink transition-colors duration-300 hover:from-brand-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                    >
                      {canSpeak ? <Phone aria-hidden="true" className="h-5 w-5" /> : <Keyboard aria-hidden="true" className="h-5 w-5" />}
                      {canSpeak ? 'Start voice call' : 'Start conversation'}
                    </button>
                    {canSpeak && (
                      <button
                        type="button"
                        onClick={() => session.start(scenario, 'text', language)}
                        className="inline-flex min-h-12 items-center gap-2 rounded-full border border-paper/30 px-5 text-sm font-medium text-paper transition-colors duration-300 hover:border-paper"
                      >
                        <Keyboard aria-hidden="true" className="h-4 w-4" />
                        Type instead
                      </button>
                    )}
                  </div>
                  <p className="mt-4 max-w-md text-xs leading-5 text-muted-invert">
                    {canSpeak
                      ? 'Your browser will ask to use the microphone. Speech is turned into text by your browser’s speech service. Speak naturally: pauses to think or breathe are fine.'
                      : 'Voice input isn’t available in this browser, so you’ll type. Chrome, Edge and Safari support speaking.'}
                    {language === 'sw' && support.synthesis && !session.voices.sw && ' This browser has no Kiswahili voice, so replies will appear as text; Microsoft Edge includes one.'}
                  </p>
                </div>
              ) : (
                <>
                  {session.notice && (
                    <p role="status" className="mt-4 flex gap-2 rounded-lg border border-paper/15 bg-paper/[0.06] px-3 py-2 text-sm text-muted-invert">
                      <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-light" />
                      {session.notice}
                    </p>
                  )}

                  <div role="log" lang={language} aria-label="Conversation transcript" aria-live="polite" className="mt-4 max-h-[17rem] min-h-[9rem] flex-1 space-y-3 overflow-y-auto pr-1 [scrollbar-color:#2A2266_transparent] [scrollbar-width:thin]">
                    {session.transcript.map((message) => (
                      <div key={message.id} className={`rise-in flex ${message.role === 'caller' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[0.95rem] leading-6 ${
                          message.role === 'caller' ? 'rounded-br-md bg-brand text-ink' : 'rounded-bl-md border border-paper/10 bg-paper/[0.07]'
                        }`}>
                          <span className="sr-only">{message.role === 'caller' ? 'You: ' : `${ASSISTANT_NAME}: `}</span>
                          {message.text}
                        </div>
                      </div>
                    ))}
                    {session.interim && (
                      <div className="flex justify-end">
                        <p className="max-w-[85%] rounded-2xl rounded-br-md border border-dashed border-brand-light/50 px-4 py-2.5 text-[0.95rem] italic leading-6 text-brand-pale">{session.interim}</p>
                      </div>
                    )}
                    <div ref={transcriptEnd} />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2" aria-label="Try asking">
                    {spokenScenario.tryAsking.map((question) => (
                      <button
                        key={question}
                        type="button"
                        disabled={status === 'thinking' || status === 'connecting'}
                        onClick={() => session.sendText(question)}
                        className="rounded-full border border-paper/15 px-3 py-1.5 text-left text-xs text-muted-invert transition-colors duration-300 hover:border-paper/40 hover:text-paper disabled:opacity-40"
                      >
                        {question}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center gap-2 sm:gap-3">
                    {canSpeak && (
                      <button
                        type="button"
                        onClick={session.toggleListening}
                        disabled={status === 'thinking' || status === 'connecting'}
                        aria-pressed={status === 'listening'}
                        aria-label={status === 'listening' ? 'I’m done speaking' : status === 'speaking' ? 'Interrupt and speak' : 'Speak'}
                        className={`relative grid h-14 w-14 shrink-0 place-items-center rounded-full transition-colors duration-300 disabled:opacity-40 ${
                          status === 'listening' ? 'bg-brand-light text-ink' : 'border border-paper/30 text-paper hover:border-paper'
                        }`}
                      >
                        {status === 'listening' && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-brand-light/30 motion-reduce:hidden" />}
                        {status === 'listening' ? <MicOff aria-hidden="true" className="relative h-6 w-6" /> : <Mic aria-hidden="true" className="relative h-6 w-6" />}
                      </button>
                    )}
                    <form onSubmit={submit} className="flex min-w-0 flex-1 items-center gap-1 rounded-full border border-paper/20 bg-paper/[0.05] pl-4 pr-1 focus-within:border-brand-light">
                      <label htmlFor={inputId} className="sr-only">Type a message</label>
                      <input
                        ref={input}
                        id={inputId}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder={mode === 'voice' ? 'Or type a message' : 'Type your message'}
                        autoComplete="off"
                        maxLength={500}
                        className="min-h-12 min-w-0 flex-1 bg-transparent text-sm text-paper outline-none placeholder:text-muted-invert/80"
                      />
                      <button type="submit" aria-label="Send" disabled={!draft.trim() || status === 'thinking'} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper/10 text-paper transition-colors duration-300 hover:bg-paper/20 disabled:opacity-30">
                        <SendHorizontal aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </form>
                    {support.synthesis && (
                      <button
                        type="button"
                        onClick={() => session.setVoiceReplies(!session.voiceReplies)}
                        aria-pressed={session.voiceReplies}
                        aria-label={session.voiceReplies ? 'Mute spoken replies' : 'Turn on spoken replies'}
                        className="hidden h-12 w-12 shrink-0 place-items-center rounded-full border border-paper/20 text-paper transition-colors duration-300 hover:border-paper/50 sm:grid"
                      >
                        {session.voiceReplies ? <Volume2 aria-hidden="true" className="h-5 w-5" /> : <VolumeX aria-hidden="true" className="h-5 w-5" />}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={session.end}
                      aria-label="End call"
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-danger text-paper transition-colors duration-300 hover:bg-[#8a1f16]"
                    >
                      <PhoneOff aria-hidden="true" className="h-5 w-5" />
                    </button>
                  </div>
                </>
              )}
            </>
          )}
          <div aria-hidden="true" className="streak" />
        </div>

        {/* Behind the conversation */}
        <aside aria-label="Behind the conversation" className="flex flex-col gap-6 bg-mist/70 p-5 sm:p-7">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-brand-deep">Behind the conversation</p>
            <p className="mt-1 text-sm leading-6 text-muted">What the receptionist does with each thing the caller says.</p>
          </div>
          <ActivityFeed events={session.events} />
          <LeadRecord lead={session.lead} scenario={scenario} />
        </aside>
      </div>
    </div>
  );
};

export default VoiceConsole;
