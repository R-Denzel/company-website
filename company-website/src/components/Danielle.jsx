import { useCallback, useEffect, useRef, useState } from 'react';
import { AudioLines, Mic, MicOff, Send, SendHorizontal, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ASSISTANT, GREETING, STARTERS } from '../assistant/danielle';
import { converse, handover } from '../assistant/guide';
import { spoken } from '../assistant/spoken';
import { SW_GREETING, SW_STARTERS } from '../assistant/swahili';
import { setMarket, useMarket } from '../lib/preferences';
import DanielleFace from './DanielleFace';
import { sampleFor } from '../samples/registry';
import { createCallListener, describeRecognitionError, getSpeechSupport, hasVoiceFor, openMicLevels, speak, stopSpeaking, warmUpVoices } from '../voicebridge/speech';

const linkClass = 'rounded-full border border-brand-deep/30 bg-paper px-3 py-1.5 text-xs font-medium text-brand-deep transition-colors hover:border-brand-deep';

const AnswerLink = ({ link, onNavigate }) => (link.href ? (
  <a href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={linkClass}>
    {link.label}
  </a>
) : (
  <Link to={link.to} state={link.enquiry && { enquiry: link.enquiry }} onClick={onNavigate} className={linkClass}>
    {link.label}
  </Link>
));

const greetings = {
  en: { id: 0, role: 'assistant', text: GREETING, suggestions: STARTERS },
  sw: { id: 0, role: 'assistant', text: SW_GREETING, suggestions: SW_STARTERS },
};

const WORDS = {
  en: { subtitle: 'Automated assistant · FutureTech Africa', placeholder: 'Ask a question', listening: 'Listening… speak, then pause.', starting: 'Starting the microphone…', speaking: 'Tap the microphone to interrupt.', silence: 'I didn’t hear anything. Tap the microphone to try again, or type.', micStopped: 'The microphone stopped. You can type instead.', talk: 'Hands-free', talkOn: 'Hands-free is on. Say “bye” to stop.', send: 'Send chat to the team' },
  sw: { subtitle: 'Msaidizi wa kidijitali · FutureTech Africa', placeholder: 'Uliza swali', listening: 'Nasikiliza… ongea, kisha nyamaza.', starting: 'Kipaza sauti kinawashwa…', speaking: 'Gusa kipaza sauti kumkatiza.', silence: 'Sikusikia kitu. Gusa kipaza sauti ujaribu tena, au andika.', micStopped: 'Kipaza sauti kimesimama. Unaweza kuandika.', talk: 'Ongea bila kugusa', talkOn: 'Unaongea bila kugusa. Sema “kwaheri” kuacha.', send: 'Tuma kwa timu' },
};

/** The site-wide chat assistant: a button in the corner that opens a small conversation. */
/** Scrolls are handled by the router; this waits for the new page, then rings the spot. */
const spotlight = (to) => {
  const id = to.split('#')[1];
  setTimeout(() => {
    const target = (id && document.getElementById(id)) || document.querySelector('main h1');
    if (!target) return;
    target.classList.add('dn-spotlight');
    setTimeout(() => target.classList.remove('dn-spotlight'), 2700);
  }, 1100);
};

const Danielle = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const market = useMarket();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([greetings.en]);
  const [language, setLanguage] = useState('en');
  const [draft, setDraft] = useState('');
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [notice, setNotice] = useState('');
  const [expression, setExpression] = useState('idle');
  const [pending, setPending] = useState(0);
  const moodTimer = useRef(null);
  const turn = useRef(0);
  const [support] = useState(getSpeechSupport);
  const [handsFree, setHandsFree] = useState(false);
  const handsFreeRef = useRef(false);
  const listenAgain = useRef(() => {});
  // What the conversation is about: topic, a half-finished estimate, and what to estimate next.
  const memory = useRef({ topic: null, flow: null, estimateKind: null, priced: null });
  const listener = useRef(null);
  const listenerLanguage = useRef('en');
  const levels = useRef(null);
  const micLive = useRef(false);
  const quietTurns = useRef(0);
  const sendRef = useRef(() => {});
  const [ready, setReady] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const nextId = useRef(1);
  const input = useRef(null);
  const toggle = useRef(null);
  const end = useRef(null);
  const canSpeak = support.recognition && support.secure;
  const words = WORDS[language];

  const stopListening = useCallback(() => {
    listener.current?.destroy();
    listener.current = null;
    levels.current?.close();
    levels.current = null;
    micLive.current = false;
    setListening(false);
    setHeard('');
  }, []);

  const setTalking = useCallback((on) => {
    handsFreeRef.current = on;
    setHandsFree(on);
  }, []);

  /** Shows an expression, then lets her face settle again. */
  const express = useCallback((mood, duration) => {
    clearTimeout(moodTimer.current);
    setExpression(mood);
    if (duration) moodTimer.current = setTimeout(() => setExpression('idle'), duration);
  }, []);

  const close = useCallback(() => {
    express('idle');
    setTalking(false);
    stopListening();
    stopSpeaking();
    setOpen(false);
    toggle.current?.focus();
  }, [express, setTalking, stopListening]);

  /** The language she greets, listens and speaks in. Typed Kiswahili switches it by itself. */
  const chooseLanguage = useCallback((next) => {
    stopListening();
    stopSpeaking();
    setNotice('');
    setLanguage(next);
    // Nothing asked yet: greet again in the chosen language.
    setMessages((items) => (items.length === 1 ? [greetings[next]] : items));
  }, [stopListening]);

  /** Adds her reply after a beat of "thinking", then speaks, moves and listens as asked. */
  const reply = useCallback((answer, { aloud }) => {
    const mine = ++turn.current;
    setPending((count) => count + 1);
    express('thinking');
    setTimeout(() => {
      setPending((count) => count - 1);
      setMessages((items) => [...items, { id: nextId.current++, role: 'assistant', ...answer }]);
      if (mine !== turn.current) return;
      const reading = Math.min(3200, 900 + answer.text.length * 15);
      express(answer.mood, reading);
      if (answer.go) {
        navigate(answer.go);
        spotlight(answer.go);
        // On a phone the chat covers the page, so step aside.
        if (window.matchMedia('(max-width: 639px)').matches) close();
      }
      const carryOn = () => {
        if (mine !== turn.current) return;
        express('idle');
        if (handsFreeRef.current) listenAgain.current();
      };
      // A spoken question gets a spoken answer, in words made for listening.
      // No voice for Kiswahili on this browser also means text only.
      if (!aloud || !support.synthesis || (answer.language === 'sw' && !hasVoiceFor('sw'))) {
        if (handsFreeRef.current) setTimeout(carryOn, reading);
        return;
      }
      express('talking');
      setSpeaking(true);
      speak(spoken(answer), { language: answer.language, female: true }).then(() => {
        setSpeaking(false);
        carryOn();
      });
    }, 400);
  }, [close, express, navigate, support.synthesis]);

  const send = useCallback((question, { aloud = false } = {}) => {
    const text = question.trim();
    if (!text) return;
    stopSpeaking();
    let answer = converse(text, { ...memory.current, market: market.code, language });
    const visitor = { id: nextId.current++, role: 'visitor', text };
    if (answer.handover) answer = handover([...messages, visitor], answer.language, market.code);
    else {
      const { flow = null, estimateKind = memory.current.estimateKind, topic = memory.current.topic, priced = memory.current.priced } = answer;
      memory.current = { flow, estimateKind, topic, priced };
      // The header switch and page prices follow what the visitor told her.
      if (answer.switchMarket) setMarket(answer.switchMarket);
    }
    if (handsFreeRef.current && (answer.done || /\b(bye|goodbye|kwaheri|stop|acha)\b/i.test(text))) setTalking(false);
    setLanguage(answer.language);
    setMessages((items) => [...items, visitor]);
    reply(answer, { aloud });
  }, [language, market.code, messages, reply, setTalking]);

  const sendToTeam = () => {
    stopListening();
    stopSpeaking();
    setTalking(false);
    reply(handover(messages, language, market.code), { aloud: false });
  };

  /** One listener serves the whole conversation, so no words are lost to a fresh start-up. */
  const startListening = () => {
    // Whatever she was saying or about to do next is interrupted.
    turn.current += 1;
    stopSpeaking();
    setNotice('');
    setHeard('');
    if (listener.current && listenerLanguage.current !== language) stopListening();
    if (!listener.current) {
      const current = createCallListener({
        language,
        // Chat questions are short, so she answers sooner than on a phone call.
        patience: 0.8,
        isVoiceActive: () => Boolean(levels.current?.isVoiceActive()),
        onReady: () => {
          micLive.current = true;
          setReady(true);
        },
        onInterim: setHeard,
        onUtterance: (text) => {
          quietTurns.current = 0;
          if (handsFreeRef.current) {
            // Stay warm for the next turn, but ignore everything until she has answered.
            current.close();
            setListening(false);
            setHeard('');
          } else stopListening();
          sendRef.current(text, { aloud: true });
        },
        onSilence: () => {
          // Hands-free waits through a couple of quiet spells before giving up.
          quietTurns.current += 1;
          if (handsFreeRef.current && quietTurns.current < 3) {
            current.open();
            return;
          }
          setTalking(false);
          stopListening();
          setNotice(words.silence);
        },
        onError: (code) => {
          setTalking(false);
          stopListening();
          setNotice(describeRecognitionError(code) || words.micStopped);
        },
      });
      if (!current) return;
      listener.current = current;
      listenerLanguage.current = language;
      // On computers the microphone level tells her you are still talking.
      if (support.levels && window.matchMedia('(pointer: fine)').matches) {
        openMicLevels().then((meter) => {
          if (listener.current === current) levels.current = meter;
          else meter?.close();
        }).catch(() => {});
      }
    }
    setReady(micLive.current);
    setListening(true);
    listener.current.open();
  };

  const toggleListening = () => {
    if (!listening) {
      quietTurns.current = 0;
      startListening();
      return;
    }
    // "I'm done": send what was heard, or stop if there was nothing.
    setTalking(false);
    if (!listener.current?.finishNow()) stopListening();
  };

  const toggleHandsFree = () => {
    setTalking(!handsFree);
    quietTurns.current = 0;
    if (handsFree) {
      stopSpeaking();
      stopListening();
    } else startListening();
  };

  useEffect(() => {
    sendRef.current = send;
    listenAgain.current = startListening;
  });

  useEffect(() => warmUpVoices(), []);

  useEffect(() => {
    if (!open) return;
    input.current?.focus({ preventScroll: true });
    express('happy', 1600);
  }, [express, open]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages, heard, pending, open]);

  useEffect(() => () => {
    clearTimeout(moodTimer.current);
    listener.current?.destroy();
    levels.current?.close();
  }, []);

  // The sample shops are separate websites, and the VoiceBridge page has its own voice assistant.
  const hidden = Boolean(sampleFor(pathname)) || pathname === '/work/voicebridge';

  useEffect(() => {
    if (!hidden) return;
    setTalking(false);
    stopListening();
    setOpen(false);
  }, [hidden, setTalking, stopListening]);

  if (hidden) return null;

  const suggestions = pending ? null : messages.at(-1).suggestions;
  const mood = listening ? 'listening' : expression;

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label={`Chat with ${ASSISTANT}`}
          onKeyDown={(event) => event.key === 'Escape' && close()}
          className="rise-in fixed inset-x-3 bottom-24 z-40 flex max-h-[min(34rem,calc(100dvh-11rem))] flex-col overflow-hidden rounded-2xl border border-line bg-paper text-ink shadow-[0_30px_80px_-30px_rgba(9,4,37,0.45)] sm:inset-x-auto sm:right-6 sm:w-[23rem]"
        >
          <div className="flex items-center justify-between gap-3 bg-ink px-4 py-3 text-paper">
            <div className="flex items-center gap-3">
              <DanielleFace mood={mood} className="h-14 w-14 ring-2 ring-brand-light/60" />
              <div>
                <p className="font-display font-semibold leading-tight">{ASSISTANT}</p>
                <p className="text-xs leading-4 text-muted-invert">{words.subtitle}</p>
              </div>
            </div>
            <div role="group" aria-label="Language" className="ml-auto flex shrink-0 rounded-full border border-paper/20 p-0.5 text-xs font-medium">
              {['en', 'sw'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => chooseLanguage(code)}
                  aria-pressed={language === code}
                  aria-label={code === 'en' ? 'English' : 'Kiswahili'}
                  className={`h-8 w-9 rounded-full uppercase transition-colors ${language === code ? 'bg-paper text-ink' : 'text-paper hover:bg-paper/10'}`}
                >
                  {code}
                </button>
              ))}
            </div>
            <button type="button" onClick={close} aria-label="Close chat" className="grid h-9 w-9 place-items-center rounded-full text-paper hover:bg-paper/10">
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <div role="log" aria-live="polite" data-lenis-prevent className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4">
            {messages.map((message) => (
              <div key={message.id} className={message.role === 'visitor' ? 'flex justify-end' : ''}>
                <div className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${message.role === 'visitor' ? 'rounded-br-md bg-ink text-paper' : 'w-fit rounded-bl-md bg-mist'}`}>
                  {message.text}
                </div>
                {message.links && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {message.links.map((link) => <AnswerLink key={link.label} link={link} onNavigate={close} />)}
                  </div>
                )}
              </div>
            ))}
            {pending > 0 && (
              <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-mist px-3.5 py-3.5" aria-label={`${ASSISTANT} is typing`}>
                {[0, 1, 2].map((dot) => <span key={dot} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted motion-reduce:animate-none" style={{ animationDelay: `${dot * 120}ms` }} />)}
              </div>
            )}
            {heard && <p className="ml-auto w-fit max-w-[90%] rounded-2xl border border-dashed border-brand-deep/40 px-3.5 py-2.5 text-sm italic text-muted">{heard}</p>}
            {suggestions && !listening && (
              <div className="flex flex-wrap gap-2 pt-1">
                {suggestions.map((question) => (
                  <button key={question} type="button" onClick={() => send(question)} className="rounded-full border border-line px-3 py-1.5 text-left text-xs text-muted transition-colors hover:border-ink hover:text-ink">
                    {question}
                  </button>
                ))}
              </div>
            )}
            <div ref={end} />
          </div>

          {(notice || listening || speaking) && (
            <p role="status" className="border-t border-line px-4 py-2 text-xs text-muted">
              {listening ? (ready ? (handsFree ? words.talkOn : words.listening) : words.starting) : speaking ? words.speaking : notice}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-4 py-2 text-xs font-medium">
            {canSpeak && (
              <button type="button" onClick={toggleHandsFree} aria-pressed={handsFree} className={`flex min-h-8 items-center gap-1.5 ${handsFree ? 'text-brand-deep' : 'text-muted hover:text-ink'}`}>
                <AudioLines aria-hidden="true" className="h-4 w-4" />
                {words.talk}
              </button>
            )}
            {messages.some((message) => message.role === 'visitor') && (
              <button type="button" onClick={sendToTeam} className="ml-auto flex min-h-8 items-center gap-1.5 text-muted hover:text-ink">
                <Send aria-hidden="true" className="h-3.5 w-3.5" />
                {words.send}
              </button>
            )}
          </div>

          <form
            className="flex items-center gap-2 border-t border-line p-3"
            onSubmit={(event) => {
              event.preventDefault();
              setTalking(false);
              stopListening();
              send(draft);
              setDraft('');
            }}
          >
            {canSpeak && (
              <button
                type="button"
                onClick={toggleListening}
                aria-pressed={listening}
                aria-label={listening ? 'I’m done speaking' : 'Ask by voice'}
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors ${listening ? 'bg-brand text-ink' : 'border border-line text-ink hover:border-ink'}`}
              >
                {listening ? <MicOff aria-hidden="true" className="h-5 w-5" /> : <Mic aria-hidden="true" className="h-5 w-5" />}
              </button>
            )}
            <input
              ref={input}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              aria-label="Your question"
              placeholder={words.placeholder}
              autoComplete="off"
              maxLength={300}
              className="h-11 min-w-0 flex-1 rounded-full border border-line px-4 text-base outline-none focus:border-brand-deep sm:text-sm"
            />
            <button type="submit" aria-label="Send" disabled={!draft.trim()} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-paper disabled:opacity-30">
              <SendHorizontal aria-hidden="true" className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <button
        ref={toggle}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-label={open ? 'Close chat' : `Chat with ${ASSISTANT}`}
        className="fixed bottom-5 right-5 z-40 flex h-14 items-center gap-2.5 rounded-full border border-paper/20 bg-ink pl-1.5 pr-5 text-sm font-medium text-paper shadow-[0_16px_40px_-16px_rgba(9,4,37,0.6)] transition-colors hover:bg-ink-soft sm:right-6"
      >
        {open
          ? <span className="grid h-11 w-11 place-items-center"><X aria-hidden="true" className="h-5 w-5" /></span>
          : <DanielleFace className="h-11 w-11" />}
        {open ? 'Close' : `Ask ${ASSISTANT}`}
      </button>
    </>
  );
};

export default Danielle;
