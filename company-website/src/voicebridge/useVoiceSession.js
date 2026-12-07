import { useCallback, useEffect, useRef, useState } from 'react';
import { createEngine, detectRemoteEngine } from './engine/index.js';
import { localizeScenario, phrasesFor } from './language.js';
import { createCallListener, describeRecognitionError, getSpeechSupport, hasVoiceFor, openMicLevels, speak, stopSpeaking, warmUpVoices } from './speech.js';

// Call states:
//   idle       no call yet          connecting  opening the line and microphone
//   speaking   assistant talking    listening   microphone open, caller's turn
//   thinking   working out a reply  waiting     caller's turn, microphone paused
//   ended      summary on screen

// A short beat before replying feels natural; much longer feels slow.
const MIN_THINKING_MS = 220;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let messageId = 0;

const usesFinePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Runs one demonstration call: engine, speech in and out, timer, activity and summary. */
export default function useVoiceSession() {
  const [support] = useState(getSpeechSupport);
  const [engineKind, setEngineKind] = useState('local');
  const [status, setStatus] = useState('idle');
  const [mode, setMode] = useState('voice');
  const [transcript, setTranscript] = useState([]);
  const [interim, setInterim] = useState('');
  const [events, setEvents] = useState([]);
  const [lead, setLead] = useState(null);
  const [report, setReport] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [notice, setNotice] = useState(null);
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [voices, setVoices] = useState({ en: true, sw: false });

  const engine = useRef(null);
  const listener = useRef(null);
  const mic = useRef(null);
  const timer = useRef(null);
  const startedAt = useRef(0);
  const live = useRef(false);
  const modeRef = useRef('voice');
  const voiceRef = useRef(true);
  const languageRef = useRef('en');
  const canSpeakLanguage = useRef(true);
  const quietTurns = useRef(0);
  const lastWord = useRef(0);
  const handleCallerRef = useRef(null);
  const silenceRef = useRef(null);
  const errorRef = useRef(null);
  // Each new turn bumps this, so a reply that was interrupted doesn't reopen the microphone.
  const turnToken = useRef(0);

  useEffect(() => {
    warmUpVoices(() => setVoices({ en: hasVoiceFor('en'), sw: hasVoiceFor('sw') }));
    let cancelled = false;
    detectRemoteEngine().then((available) => {
      if (!cancelled && available) setEngineKind('remote');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    voiceRef.current = voiceReplies;
    if (!voiceReplies) stopSpeaking();
  }, [voiceReplies]);

  const releaseAudio = useCallback(() => {
    listener.current?.destroy();
    listener.current = null;
    stopSpeaking();
    mic.current?.close();
    mic.current = null;
  }, []);

  useEffect(() => () => {
    live.current = false;
    clearInterval(timer.current);
    releaseAudio();
  }, [releaseAudio]);

  const switchToText = useCallback((message) => {
    modeRef.current = 'text';
    setMode('text');
    listener.current?.destroy();
    listener.current = null;
    mic.current?.close();
    mic.current = null;
    setInterim('');
    if (message) setNotice(message);
  }, []);

  /** One listener for the whole call; it stays warm between turns on desktop. */
  const ensureListener = useCallback(() => {
    if (listener.current) return listener.current;
    listener.current = createCallListener({
      language: languageRef.current,
      isVoiceActive: () => Boolean(mic.current?.isVoiceActive?.()),
      onInterim: (text) => live.current && setInterim(text),
      onUtterance: (text) => {
        quietTurns.current = 0;
        setInterim('');
        // Thinking sounds help the caller, not the transcript.
        const said = text.replace(/(^|\s)(u+m+|u+h+|e+r+m*|h+m+|e{2,}|e+h{2,}|m{3,})(?=[\s,.]|$)[,.]?/gi, ' ').replace(/\s+/g, ' ').trim();
        handleCallerRef.current?.(said || text);
      },
      onSilence: () => silenceRef.current?.(),
      onError: (code) => errorRef.current?.(code),
    });
    return listener.current;
  }, []);

  const listen = useCallback(() => {
    if (!live.current || modeRef.current !== 'voice') return;
    stopSpeaking();
    const current = ensureListener();
    if (!current) return;
    current.open();
    setStatus('listening');
  }, [ensureListener]);

  errorRef.current = (code) => {
    setInterim('');
    listener.current = null;
    if (!live.current) return;
    switchToText(describeRecognitionError(code) || 'Speech recognition stopped unexpectedly. You can type instead.');
    setStatus('waiting');
  };

  const finish = useCallback(() => {
    if (!engine.current) return;
    live.current = false;
    clearInterval(timer.current);
    releaseAudio();
    setInterim('');
    const duration = Math.round((Date.now() - startedAt.current) / 1000);
    setElapsed(duration);
    setReport({ ...engine.current.report(), duration });
    setStatus('ended');
  }, [releaseAudio]);

  /** Says something aloud (when voice replies are on), then hands the line back to the caller. */
  const sayAndListen = useCallback(async (text, { end = false } = {}) => {
    turnToken.current += 1;
    const token = turnToken.current;
    listener.current?.close();
    if (voiceRef.current && support.synthesis && canSpeakLanguage.current) {
      setStatus('speaking');
      await speak(text, { language: languageRef.current, onWord: () => { lastWord.current = performance.now(); } });
    }
    if (!live.current || token !== turnToken.current) return;
    if (end) {
      finish();
      return;
    }
    if (modeRef.current === 'voice') listen();
    else setStatus('waiting');
  }, [finish, listen, support.synthesis]);

  /** Shows a turn, speaks it, then hands the line back to the caller. */
  const deliver = useCallback((turn) => {
    setTranscript((items) => [...items, { id: (messageId += 1), role: 'assistant', text: turn.reply, at: Date.now() }]);
    setEvents((items) => [...items, ...turn.events]);
    setLead(turn.lead);
    return sayAndListen(turn.reply, { end: turn.end });
  }, [sayAndListen]);

  // A caller who goes quiet gets a gentle prompt once, then the microphone pauses until they tap it.
  silenceRef.current = () => {
    if (!live.current || modeRef.current !== 'voice') return;
    quietTurns.current += 1;
    if (quietTurns.current === 1) {
      const text = phrasesFor(languageRef.current).stillThere;
      setTranscript((items) => [...items, { id: (messageId += 1), role: 'assistant', text, at: Date.now() }]);
      sayAndListen(text);
      return;
    }
    listener.current?.close();
    setStatus('waiting');
  };

  const handleCaller = useCallback(async (text) => {
    const clean = text.trim();
    if (!clean || !live.current || !engine.current) return;
    turnToken.current += 1;
    listener.current?.close();
    stopSpeaking();
    setInterim('');
    setTranscript((items) => [...items, { id: (messageId += 1), role: 'caller', text: clean, at: Date.now() }]);
    setStatus('thinking');
    const [turn] = await Promise.all([engine.current.respond(clean), wait(MIN_THINKING_MS)]);
    if (live.current) deliver(turn);
  }, [deliver]);

  handleCallerRef.current = handleCaller;

  const start = useCallback(async (scenario, requestedMode = 'voice', language = 'en') => {
    releaseAudio();
    setTranscript([]);
    setEvents([]);
    setReport(null);
    setNotice(null);
    setInterim('');
    setElapsed(0);
    quietTurns.current = 0;
    languageRef.current = language;
    canSpeakLanguage.current = language === 'en' || hasVoiceFor(language);

    let callMode = requestedMode;
    const notices = [];
    if (callMode === 'voice' && !support.recognition) {
      callMode = 'text';
      notices.push('Voice input isn’t available in this browser, so this call uses typing. Chrome, Edge and Safari support speaking.');
    } else if (callMode === 'voice' && !support.secure) {
      callMode = 'text';
      notices.push('The microphone only works on a secure (https) page, so this call uses typing.');
    }
    if (language === 'sw' && support.synthesis && !canSpeakLanguage.current) {
      notices.push('This browser has no Kiswahili voice, so Amani’s replies appear as text. Microsoft Edge includes Kiswahili voices.');
    }
    modeRef.current = callMode;
    setMode(callMode);
    setStatus('connecting');

    // On desktop, open the microphone first: it asks for permission clearly, drives the live
    // waveform, and tells the listener when the caller is still talking.
    if (callMode === 'voice' && support.levels && usesFinePointer()) {
      try {
        mic.current = await openMicLevels();
      } catch (error) {
        if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') {
          callMode = 'text';
          switchToText();
          notices.push('Microphone access was blocked, so this call uses typing. You can allow the microphone in your browser’s site settings and start again.');
        } else if (error?.name === 'NotFoundError') {
          callMode = 'text';
          switchToText();
          notices.push('No microphone was found, so this call uses typing.');
        }
      }
    }
    if (notices.length) setNotice(notices.join(' '));

    engine.current = createEngine(localizeScenario(scenario, language), engineKind);
    live.current = true;
    startedAt.current = Date.now();
    clearInterval(timer.current);
    timer.current = setInterval(() => setElapsed(Math.round((Date.now() - startedAt.current) / 1000)), 1000);
    // Warm the recogniser up while the greeting plays, so it is ready the moment it ends.
    if (callMode === 'voice') ensureListener()?.warm();
    const turn = await engine.current.start();
    if (live.current) deliver(turn);
  }, [deliver, engineKind, ensureListener, releaseAudio, support, switchToText]);

  /** The microphone button: interrupt the assistant, start listening, or say "I'm done". */
  const toggleListening = useCallback(() => {
    if (!live.current) return;
    if (modeRef.current !== 'voice') {
      if (!support.recognition) return;
      modeRef.current = 'voice';
      setMode('voice');
      setNotice(null);
    }
    if (status === 'listening') {
      // The caller has finished: send what was heard now. Nothing heard pauses the microphone.
      if (!listener.current?.finishNow()) {
        listener.current?.close();
        setInterim('');
        setStatus('waiting');
      }
      return;
    }
    quietTurns.current = 0;
    turnToken.current += 1;
    listen();
  }, [listen, status, support.recognition]);

  const sendText = useCallback((text) => {
    listener.current?.close();
    handleCaller(text);
  }, [handleCaller]);

  const reset = useCallback(() => {
    live.current = false;
    clearInterval(timer.current);
    releaseAudio();
    engine.current = null;
    setStatus('idle');
    setTranscript([]);
    setEvents([]);
    setLead(null);
    setReport(null);
    setNotice(null);
    setInterim('');
    setElapsed(0);
  }, [releaseAudio]);

  return {
    support,
    voices,
    engineKind,
    status,
    mode,
    transcript,
    interim,
    events,
    lead,
    report,
    elapsed,
    notice,
    voiceReplies,
    setVoiceReplies,
    isLive: !['idle', 'ended'].includes(status),
    mic,
    lastWord,
    start,
    sendText,
    toggleListening,
    end: finish,
    reset,
  };
}
