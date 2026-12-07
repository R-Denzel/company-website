// Browser speech: recognition (caller to text), synthesis (reply to voice) and microphone level.
// Everything here is feature-detected. When a browser lacks a feature, the demo says so and
// offers typing instead; it never pretends to listen.

const RecognitionClass = () => (typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null);

export const getSpeechSupport = () => {
  if (typeof window === 'undefined') return { recognition: false, synthesis: false, secure: false };
  return {
    recognition: Boolean(RecognitionClass()),
    synthesis: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
    secure: window.isSecureContext,
    levels: Boolean(navigator.mediaDevices?.getUserMedia) && Boolean(window.AudioContext || window.webkitAudioContext),
  };
};

const RECOGNITION_ERRORS = {
  'not-allowed': 'Microphone access was blocked. Allow the microphone in your browser’s site settings, or type instead.',
  'service-not-allowed': 'This browser does not allow speech recognition here. You can type instead.',
  'audio-capture': 'No microphone was found. Check that one is connected, or type instead.',
  network: 'The browser’s speech service could not be reached. Check your connection, or type instead.',
  'language-not-supported': 'Speech recognition is not available in this language on this browser. You can type instead.',
};

export const describeRecognitionError = (code) => RECOGNITION_ERRORS[code] || null;

/**
 * Listens for one utterance. Calls onInterim with partial text while the caller speaks,
 * then onFinal once with the complete text, or onEnd with nothing heard.
 */
export const createListener = ({ onStart, onInterim, onFinal, onEnd, onError }) => {
  const Recognition = RecognitionClass();
  if (!Recognition) return null;

  const recognition = new Recognition();
  const browserLanguage = typeof navigator !== 'undefined' ? navigator.language : 'en-GB';
  recognition.lang = browserLanguage?.toLowerCase().startsWith('en') ? browserLanguage : 'en-GB';
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  let finalText = '';
  let active = false;

  recognition.onstart = () => {
    active = true;
    onStart?.();
  };
  recognition.onresult = (event) => {
    let interim = '';
    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const result = event.results[index];
      if (result.isFinal) finalText += result[0].transcript;
      else interim += result[0].transcript;
    }
    onInterim?.((finalText + interim).trim());
  };
  recognition.onerror = (event) => {
    // "no-speech" and "aborted" are normal: the caller said nothing, or we stopped listening.
    if (event.error === 'no-speech' || event.error === 'aborted') return;
    onError?.(event.error);
  };
  recognition.onend = () => {
    active = false;
    const text = finalText.trim();
    finalText = '';
    if (text) onFinal?.(text);
    else onEnd?.();
  };

  return {
    start() {
      if (active) return;
      try {
        recognition.start();
      } catch {
        // Starting twice throws; the session is already running.
      }
    },
    stop() {
      if (active) recognition.stop();
    },
    abort() {
      recognition.onend = null;
      recognition.onresult = null;
      recognition.abort();
      active = false;
    },
  };
};

// Voices that sound natural, in order of preference, where the browser has them.
const PREFERRED_VOICES = [/natural/i, /neural/i, /google uk english female/i, /sonia/i, /libby/i, /aria/i, /jenny/i, /samantha/i, /serena/i, /moira/i, /karen/i, /tessa/i, /google us english/i];

let cachedVoice = null;

const pickVoice = () => {
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices().filter((voice) => voice.lang?.toLowerCase().startsWith('en'));
  if (!voices.length) return null;
  const local = (list) => list.find((voice) => voice.lang.toLowerCase().startsWith('en-gb')) || list.find((voice) => /en-(ke|za|ng|ie|au)/i.test(voice.lang)) || list[0];
  for (const pattern of PREFERRED_VOICES) {
    const matches = voices.filter((voice) => pattern.test(voice.name));
    if (matches.length) {
      cachedVoice = local(matches);
      return cachedVoice;
    }
  }
  cachedVoice = local(voices);
  return cachedVoice;
};

/** Loads the voice list early; some browsers fill it in asynchronously. */
export const warmUpVoices = () => {
  if (!getSpeechSupport().synthesis) return;
  pickVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    cachedVoice = null;
    pickVoice();
  }, { once: true });
};

/**
 * Speaks a reply sentence by sentence (long utterances stall in some browsers).
 * onWord fires at word boundaries so the waveform can follow the voice.
 * Resolves when finished or cancelled.
 */
export const speak = (text, { onWord } = {}) => new Promise((resolve) => {
  if (!getSpeechSupport().synthesis || !text) {
    resolve();
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const sentences = text.match(/[^.!?]+[.!?]+[”"’']?|[^.!?]+$/g)?.map((part) => part.trim()).filter(Boolean) || [text];
  const voice = pickVoice();
  let index = 0;
  let finished = false;
  let watchdog = null;

  const done = () => {
    if (finished) return;
    finished = true;
    clearTimeout(watchdog);
    resolve();
  };

  const next = () => {
    clearTimeout(watchdog);
    if (finished) return;
    if (index >= sentences.length) {
      done();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(sentences[index]);
    index += 1;
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || 'en-GB';
    utterance.rate = 1.02;
    utterance.pitch = 1;
    utterance.onboundary = () => onWord?.();
    utterance.onend = next;
    utterance.onerror = next;
    // Some browsers never fire `end`: move on after a generous estimate of the sentence length.
    watchdog = setTimeout(next, 1500 + utterance.text.split(' ').length * 520);
    synth.speak(utterance);
  };

  speak.cancel = () => {
    synth.cancel();
    done();
  };
  next();
});

export const stopSpeaking = () => {
  speak.cancel?.();
  if (getSpeechSupport().synthesis) window.speechSynthesis.cancel();
};

/**
 * Opens the microphone to measure its level for the waveform. Returns null if unavailable.
 * Only used on desktop: phones may not share the microphone with speech recognition.
 */
export const openMicLevels = async () => {
  if (!getSpeechSupport().levels) return null;
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const Context = window.AudioContext || window.webkitAudioContext;
  const context = new Context();
  const source = context.createMediaStreamSource(stream);
  const analyser = context.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.75;
  source.connect(analyser);
  const data = new Uint8Array(analyser.frequencyBinCount);

  return {
    /** Loudness in `count` bands from 0 to 1, low to high frequencies of the voice range. */
    bands(count) {
      analyser.getByteFrequencyData(data);
      const usable = Math.floor(data.length * 0.6);
      const size = Math.max(1, Math.floor(usable / count));
      return Array.from({ length: count }, (unused, band) => {
        let sum = 0;
        for (let offset = 0; offset < size; offset += 1) sum += data[band * size + offset] || 0;
        return Math.min(1, (sum / size / 255) * 1.6);
      });
    },
    close() {
      stream.getTracks().forEach((track) => track.stop());
      context.close().catch(() => {});
    },
  };
};
