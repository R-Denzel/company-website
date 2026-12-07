import { useCallback, useEffect, useRef, useState } from 'react';
import { createEngine, detectRemoteEngine } from './engine/index.js';
import { createListener, describeRecognitionError, getSpeechSupport, openMicLevels, speak, stopSpeaking, warmUpVoices } from './speech.js';

// Call states:
//   idle       no call yet          connecting  opening the line and microphone
//   speaking   assistant talking    listening   microphone open, caller speaking
//   thinking   working out a reply  waiting     caller's turn, microphone closed
//   ended      summary on screen

const MIN_THINKING_MS = 450;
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

  const engine = useRef(null);
  const listener = useRef(null);
  const mic = useRef(null);
  const timer = useRef(null);
  const startedAt = useRef(0);
  const live = useRef(false);
  const modeRef = useRef('voice');
  const voiceRef = useRef(true);
  const quietTurns = useRef(0);
  const lastWord = useRef(0);
  const handleCallerRef = useRef(null);
  // Each new turn bumps this, so a reply that was interrupted doesn't reopen the microphone.
  const turnToken = useRef(0);

  useEffect(() => {
    warmUpVoices();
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
    listener.current?.abort();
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
    listener.current?.abort();
    listener.current = null;
    mic.current?.close();
    mic.current = null;
    if (message) setNotice(message);
  }, []);

  const listen = useCallback(() => {
    if (!live.current || modeRef.current !== 'voice') return;
    stopSpeaking();
    listener.current?.abort();
    listener.current = createListener({
      onStart: () => live.current && setStatus('listening'),
      onInterim: (text) => setInterim(text),
      onFinal: (text) => {
        quietTurns.current = 0;
        setInterim('');
        handleCallerRef.current?.(text);
      },
      onEnd: () => {
        setInterim('');
        if (!live.current) return;
        quietTurns.current += 1;
        setStatus('waiting');
        // Listen once more after a silence, then wait for the caller to tap the microphone.
        if (quietTurns.current < 2) setTimeout(() => live.current && modeRef.current === 'voice' && listen(), 250);
      },
      onError: (code) => {
        setInterim('');
        if (!live.current) return;
        const message = describeRecognitionError(code) || 'Speech recognition stopped unexpectedly. You can type instead.';
        switchToText(message);
        setStatus('waiting');
      },
    });
    listener.current?.start();
  }, [switchToText]);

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

  /** Shows a turn, speaks it, then hands the line back to the caller. */
  const deliver = useCallback(async (turn) => {
    turnToken.current += 1;
    const token = turnToken.current;
    setTranscript((items) => [...items, { id: (messageId += 1), role: 'assistant', text: turn.reply, at: Date.now() }]);
    setEvents((items) => [...items, ...turn.events]);
    setLead(turn.lead);

    if (voiceRef.current && support.synthesis) {
      setStatus('speaking');
      await speak(turn.reply, { onWord: () => { lastWord.current = performance.now(); } });
    }
    if (!live.current || token !== turnToken.current) return;
    if (turn.end) {
      finish();
      return;
    }
    if (modeRef.current === 'voice') listen();
    else setStatus('waiting');
  }, [finish, listen, support.synthesis]);

  const handleCaller = useCallback(async (text) => {
    const clean = text.trim();
    if (!clean || !live.current || !engine.current) return;
    turnToken.current += 1;
    listener.current?.abort();
    listener.current = null;
    stopSpeaking();
    setTranscript((items) => [...items, { id: (messageId += 1), role: 'caller', text: clean, at: Date.now() }]);
    setStatus('thinking');
    const [turn] = await Promise.all([engine.current.respond(clean), wait(MIN_THINKING_MS)]);
    if (live.current) deliver(turn);
  }, [deliver]);

  handleCallerRef.current = handleCaller;

  const start = useCallback(async (scenario, requestedMode = 'voice') => {
    releaseAudio();
    setTranscript([]);
    setEvents([]);
    setReport(null);
    setNotice(null);
    setInterim('');
    setElapsed(0);
    quietTurns.current = 0;

    let callMode = requestedMode;
    if (callMode === 'voice' && !support.recognition) {
      callMode = 'text';
      setNotice('Voice input isn’t available in this browser, so this call uses typing. Chrome, Edge and Safari support speaking.');
    } else if (callMode === 'voice' && !support.secure) {
      callMode = 'text';
      setNotice('The microphone only works on a secure (https) page, so this call uses typing.');
    }
    modeRef.current = callMode;
    setMode(callMode);
    setStatus('connecting');

    // On desktop, open the microphone first: it asks for permission clearly and drives the live waveform.
    if (callMode === 'voice' && support.levels && usesFinePointer()) {
      try {
        mic.current = await openMicLevels();
      } catch (error) {
        if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') {
          callMode = 'text';
          switchToText('Microphone access was blocked, so this call uses typing. You can allow the microphone in your browser’s site settings and start again.');
        } else if (error?.name === 'NotFoundError') {
          callMode = 'text';
          switchToText('No microphone was found, so this call uses typing.');
        }
      }
    }

    engine.current = createEngine(scenario, engineKind);
    live.current = true;
    startedAt.current = Date.now();
    clearInterval(timer.current);
    timer.current = setInterval(() => setElapsed(Math.round((Date.now() - startedAt.current) / 1000)), 1000);
    const turn = await engine.current.start();
    if (live.current) deliver(turn);
  }, [deliver, engineKind, releaseAudio, support, switchToText]);

  /** The microphone button: interrupt the assistant, start listening, or stop. */
  const toggleListening = useCallback(() => {
    if (!live.current) return;
    if (modeRef.current !== 'voice') {
      if (!support.recognition) return;
      modeRef.current = 'voice';
      setMode('voice');
      setNotice(null);
    }
    if (status === 'listening') {
      listener.current?.stop();
      return;
    }
    quietTurns.current = 0;
    turnToken.current += 1;
    listen();
  }, [listen, status, support.recognition]);

  const sendText = useCallback((text) => {
    if (status === 'listening') listener.current?.abort();
    handleCaller(text);
  }, [handleCaller, status]);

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
