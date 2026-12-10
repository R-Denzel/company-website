// Browser speech: recognition (caller to text), synthesis (reply to voice) and microphone level.
// Everything here is feature-detected. When a browser lacks a feature, the demo says so and
// offers typing instead; it never pretends to listen.

const RecognitionClass = () => (typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null);

const userAgent = () => (typeof navigator === 'undefined' ? '' : navigator.userAgent || '');
// Phones end recognition after every phrase and beep on each start, so they listen per turn.
// Desktops keep one recognition session open for the whole call, which removes the restart delay.
const isMobile = () => /Android|iPhone|iPad|iPod/i.test(userAgent()) || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1 && /Macintosh/.test(userAgent()));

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
  'language-not-supported': 'Speech recognition isn’t available in this language on this browser. Try Chrome or Edge, or type instead.',
  unstable: 'Speech recognition keeps stopping on this browser. You can type instead.',
};

export const describeRecognitionError = (code) => RECOGNITION_ERRORS[code] || null;

/** Recognition languages: the caller's own English variant where the browser has one. */
export const recognitionLanguage = (language) => {
  if (language === 'sw') return 'sw-KE';
  const browser = typeof navigator !== 'undefined' ? navigator.language : '';
  return browser?.toLowerCase().startsWith('en') ? browser : 'en-GB';
};

// ---- Knowing when the caller has finished -------------------------------------------
//
// People pause to breathe, think, or find a number. Ending the turn at the first gap cuts them
// off; waiting too long feels slow. So the wait depends on what has been said so far.

// Words a sentence doesn't end on: connectors, fillers and openers in English and Kiswahili.
const UNFINISHED = /\b(and|but|or|so|because|the|a|an|my|is|to|for|on|at|with|in|of|from|um+|uh+|er+|erm|hmm+|ah+|like|then|which|that|it's|i'm|i|we|our|your|about|na|lakini|au|ama|kwa|ya|wa|za|la|cha|ni|kama|halafu|alafu|yaani|eee+|ehh*|mmm+|kwamba|nataka|ningependa|jina langu|namba yangu|nambari yangu)$/i;
const SHORT_ANSWERS = /^(yes|yeah|yep|no|nope|okay|ok|sure|correct|right|skip|ndiyo|ndio|hapana|sawa|ruka|asante|thank you|thanks|bye|goodbye|kwaheri)[.!]?$/i;

const endpointDelay = (text, settled) => {
  const clean = text.trim().toLowerCase().replace(/[.,!?]+$/, '');
  if (!clean) return 1800;
  if (UNFINISHED.test(clean)) return 2800;
  // A phone number or email being read out comes in bursts.
  const digits = (clean.match(/\d/g) || []).length;
  if (/\d$/.test(clean) && digits > 0 && digits < 9) return 2600;
  if (/\b(at|dot|nukta)$/.test(clean)) return 2600;
  if (SHORT_ANSWERS.test(clean)) return settled ? 700 : 1000;
  return settled ? 1200 : 1600;
};

/**
 * One listener for a whole call.
 *   open()      the caller's turn: start capturing their words
 *   close()     the assistant's turn: ignore anything heard (including its own voice)
 *   finishNow() the caller tapped "done": send what was heard straight away
 *   destroy()   end of the call
 * Callbacks: onSpeech (caller started), onInterim(text), onUtterance(text), onSilence(), onError(code).
 * `isVoiceActive` (optional) reports live microphone energy, so a caller who is still speaking
 * isn't cut off while the recogniser catches up.
 */
export const createCallListener = ({ language = 'en', patience = 1, isVoiceActive, onReady, onSpeech, onInterim, onUtterance, onSilence, onError }) => {
  const Recognition = RecognitionClass();
  if (!Recognition) return null;

  const keepAlive = !isMobile();
  let recognition = null;
  let running = false;
  let capturing = false;
  let destroyed = false;

  // Text for the current caller turn.
  let carried = '';
  let parts = [];
  let ignoreBelow = 0;
  let seenLength = 0;
  let lastSettled = true;
  let heardSomething = false;

  let endpointTimer = null;
  let silenceTimer = null;
  let restarts = [];
  let networkRetries = 0;

  const turnText = () => `${carried} ${parts.filter(Boolean).join(' ')}`.replace(/\s+/g, ' ').trim();

  const clearTimers = () => {
    clearTimeout(endpointTimer);
    clearTimeout(silenceTimer);
  };

  const armSilence = () => {
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => {
      if (capturing && !turnText()) onSilence?.();
    }, 9000);
  };

  const commit = () => {
    clearTimers();
    const text = turnText();
    carried = '';
    parts = [];
    ignoreBelow = seenLength;
    heardSomething = false;
    if (!text) return;
    capturing = false;
    onUtterance?.(text);
  };

  const scheduleEndpoint = () => {
    clearTimeout(endpointTimer);
    const text = turnText();
    endpointTimer = setTimeout(function check() {
      if (!capturing) return;
      // Still hearing a voice: the recogniser is behind, so keep waiting.
      if (isVoiceActive?.()) {
        endpointTimer = setTimeout(check, 350);
        return;
      }
      commit();
    }, endpointDelay(text, lastSettled) * patience);
  };

  const build = () => {
    const instance = new Recognition();
    instance.lang = recognitionLanguage(language);
    instance.interimResults = true;
    instance.continuous = keepAlive;
    instance.maxAlternatives = 1;

    instance.onstart = () => {
      running = true;
      if (!destroyed) onReady?.();
    };
    instance.onresult = (event) => {
      if (destroyed) return;
      networkRetries = 0;
      seenLength = event.results.length;
      if (!capturing) {
        // The assistant's turn: whatever is heard (often its own voice) is dropped for good.
        ignoreBelow = Math.max(ignoreBelow, event.results.length);
        return;
      }
      let settled = true;
      for (let index = Math.max(event.resultIndex, ignoreBelow); index < event.results.length; index += 1) {
        const result = event.results[index];
        parts[index - ignoreBelow] = result[0].transcript.trim();
        if (!result.isFinal) settled = false;
      }
      lastSettled = settled;
      const text = turnText();
      if (!text) return;
      if (!heardSomething) {
        heardSomething = true;
        clearTimeout(silenceTimer);
        onSpeech?.();
      }
      onInterim?.(text);
      scheduleEndpoint();
    };
    instance.onerror = (event) => {
      if (destroyed) return;
      if (event.error === 'no-speech' || event.error === 'aborted') return;
      if (event.error === 'network' && networkRetries < 2) {
        networkRetries += 1;
        return;
      }
      fail(event.error);
    };
    instance.onend = () => {
      running = false;
      if (destroyed) return;
      // Keep what this session heard, then carry on listening.
      const heard = parts.filter(Boolean).join(' ');
      if (heard) carried = `${carried} ${heard}`.trim();
      parts = [];
      ignoreBelow = 0;
      seenLength = 0;
      if (capturing || keepAlive) restart();
    };
    return instance;
  };

  const fail = (code) => {
    clearTimers();
    capturing = false;
    destroyed = true;
    try {
      recognition?.abort();
    } catch {
      // Already stopped.
    }
    onError?.(code);
  };

  const begin = () => {
    if (running || destroyed) return;
    recognition = build();
    try {
      recognition.start();
      running = true;
    } catch {
      // Already starting.
    }
  };

  const restart = () => {
    const now = Date.now();
    restarts = restarts.filter((time) => now - time < 6000);
    restarts.push(now);
    // A browser that ends recognition straight after every start can't be used for voice.
    if (restarts.length > 8) {
      fail('unstable');
      return;
    }
    setTimeout(begin, keepAlive ? 60 : 0);
  };

  return {
    open() {
      if (destroyed) return;
      carried = '';
      parts = [];
      ignoreBelow = seenLength;
      heardSomething = false;
      lastSettled = true;
      capturing = true;
      armSilence();
      begin();
    },
    close() {
      clearTimers();
      capturing = false;
      carried = '';
      parts = [];
      heardSomething = false;
      if (!keepAlive && running) {
        try {
          recognition.abort();
        } catch {
          // Already stopped.
        }
      }
    },
    /** Sends what was heard straight away. False if nothing was heard. */
    finishNow() {
      if (!capturing || !turnText()) return false;
      commit();
      return true;
    },
    /** Starts recognition ahead of the caller's turn (desktop), so no words are lost to start-up. */
    warm() {
      if (keepAlive) begin();
    },
    get capturing() {
      return capturing;
    },
    destroy() {
      destroyed = true;
      capturing = false;
      clearTimers();
      if (recognition) {
        recognition.onend = null;
        recognition.onresult = null;
        recognition.onerror = null;
        try {
          recognition.abort();
        } catch {
          // Already stopped.
        }
      }
    },
  };
};

// ---- Speaking -------------------------------------------------------------------------

// Voices that sound natural, in order of preference, where the browser has them.
const PREFERRED_VOICES = {
  en: [/natural/i, /neural/i, /google uk english female/i, /sonia/i, /libby/i, /aria/i, /jenny/i, /samantha/i, /serena/i, /moira/i, /karen/i, /tessa/i, /google us english/i],
  sw: [/zuri/i, /rafiki/i, /natural/i, /neural/i, /google/i],
};

// Women's voices, most human first: Edge's "Natural" voices, then the better built-in ones.
const FEMALE_VOICES = {
  en: [/asilia/i, /sonia.*natural/i, /libby.*natural/i, /(aria|jenny|ava|emma|leah|ezinne|natasha|clara).*natural/i, /google uk english female/i,
    /samantha|serena|martha|karen|moira|tessa/i, /sonia|libby|aria|jenny/i, /hazel|susan|zira|female/i],
  sw: [/zuri/i, /rehema/i, /female/i],
};

const cachedVoices = {};

const voicesFor = (language) => {
  const all = window.speechSynthesis.getVoices();
  return language === 'sw'
    ? all.filter((voice) => /^sw/i.test(voice.lang) || /swahili|kiswahili/i.test(voice.name))
    : all.filter((voice) => voice.lang?.toLowerCase().startsWith('en'));
};

const pickVoice = (language = 'en', female = false) => {
  const key = female ? `${language}:female` : language;
  if (cachedVoices[key]) return cachedVoices[key];
  const voices = voicesFor(language);
  if (!voices.length) return null;
  const local = (list) => (language === 'sw'
    ? list.find((voice) => /ke/i.test(voice.lang)) || list[0]
    : list.find((voice) => voice.lang.toLowerCase().startsWith('en-gb')) || list.find((voice) => /en-(ke|za|ng|ie|au)/i.test(voice.lang)) || list[0]);
  const patterns = [...(female ? FEMALE_VOICES[language] || [] : []), ...(PREFERRED_VOICES[language] || [])];
  for (const pattern of patterns) {
    const matches = voices.filter((voice) => pattern.test(voice.name));
    if (matches.length) {
      cachedVoices[key] = local(matches);
      return cachedVoices[key];
    }
  }
  cachedVoices[key] = local(voices);
  return cachedVoices[key];
};

/** True if the browser has a voice for the language (Kiswahili voices are not everywhere). */
export const hasVoiceFor = (language) => getSpeechSupport().synthesis && voicesFor(language).length > 0;

/** Loads the voice list early; some browsers fill it in asynchronously. */
export const warmUpVoices = (onReady) => {
  if (!getSpeechSupport().synthesis) return;
  pickVoice('en');
  onReady?.();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    Object.keys(cachedVoices).forEach((key) => delete cachedVoices[key]);
    onReady?.();
  });
};

// Joins sentences into chunks of up to ~200 characters: fewer utterances means fewer gaps,
// while staying short enough for browsers that stall on long utterances.
const chunk = (text) => {
  const sentences = text.match(/[^.!?]+[.!?]+[”"’']?|[^.!?]+$/g)?.map((part) => part.trim()).filter(Boolean) || [text];
  return sentences.reduce((chunks, sentence) => {
    const last = chunks.at(-1);
    if (last && last.length + sentence.length < 200) chunks[chunks.length - 1] = `${last} ${sentence}`;
    else chunks.push(sentence);
    return chunks;
  }, []);
};

let cancelCurrent = null;

/**
 * Speaks a reply. onWord fires at word boundaries so the waveform can follow the voice.
 * Resolves when finished or cancelled.
 */
export const speak = (text, { onWord, language = 'en', female = false } = {}) => new Promise((resolve) => {
  if (!getSpeechSupport().synthesis || !text) {
    resolve();
    return;
  }
  const synth = window.speechSynthesis;
  cancelCurrent?.();
  // Cancelling an idle synthesiser delays the next utterance in some browsers.
  if (synth.speaking || synth.pending) synth.cancel();
  const chunks = chunk(text);
  const voice = pickVoice(language, female);
  let index = 0;
  let finished = false;
  let watchdog = null;

  const done = () => {
    if (finished) return;
    finished = true;
    clearTimeout(watchdog);
    if (cancelCurrent === cancel) cancelCurrent = null;
    resolve();
  };

  const next = () => {
    clearTimeout(watchdog);
    if (finished) return;
    if (index >= chunks.length) {
      done();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    index += 1;
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || (language === 'sw' ? 'sw-KE' : 'en-GB');
    // Natural voices sound most human at their own pace.
    utterance.rate = language === 'sw' || /natural|neural/i.test(voice?.name || '') ? 1 : 1.02;
    utterance.pitch = 1;
    utterance.onboundary = () => onWord?.();
    utterance.onend = next;
    utterance.onerror = next;
    // Some browsers never fire `end`: move on after a generous estimate of the length.
    watchdog = setTimeout(next, 2000 + utterance.text.split(' ').length * 480);
    synth.speak(utterance);
  };

  const cancel = () => {
    synth.cancel();
    done();
  };
  cancelCurrent = cancel;
  next();
});

export const stopSpeaking = () => {
  cancelCurrent?.();
  if (getSpeechSupport().synthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
};

/**
 * Opens the microphone to measure its level for the waveform and to tell when the caller is
 * still talking. Returns null if unavailable. Desktop only: phones may not share the microphone
 * with speech recognition. The stream is unprocessed, so it doesn't change what the
 * recogniser hears.
 */
export const openMicLevels = async () => {
  if (!getSpeechSupport().levels) return null;
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const Context = window.AudioContext || window.webkitAudioContext;
  const context = new Context();
  const source = context.createMediaStreamSource(stream);
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  analyser.smoothingTimeConstant = 0.6;
  source.connect(analyser);
  const data = new Uint8Array(analyser.frequencyBinCount);
  const wave = new Uint8Array(analyser.fftSize);

  // Background noise level, learnt continuously so a fan or street noise isn't taken for speech.
  let noiseFloor = 0.02;
  let lastVoiceAt = 0;

  const loudness = () => {
    analyser.getByteTimeDomainData(wave);
    let sum = 0;
    for (let index = 0; index < wave.length; index += 1) {
      const sample = (wave[index] - 128) / 128;
      sum += sample * sample;
    }
    return Math.sqrt(sum / wave.length);
  };

  const sampler = setInterval(() => {
    const level = loudness();
    if (level < noiseFloor * 1.6) noiseFloor = noiseFloor * 0.95 + level * 0.05;
    else noiseFloor = Math.min(0.08, noiseFloor * 1.002);
    if (level > Math.max(0.025, noiseFloor * 2.4)) lastVoiceAt = performance.now();
  }, 50);

  return {
    /** Loudness in `count` bands from 0 to 1, low to high frequencies of the voice range. */
    bands(count) {
      analyser.getByteFrequencyData(data);
      const usable = Math.floor(data.length * 0.35);
      const size = Math.max(1, Math.floor(usable / count));
      return Array.from({ length: count }, (unused, band) => {
        let sum = 0;
        for (let offset = 0; offset < size; offset += 1) sum += data[band * size + offset] || 0;
        return Math.min(1, (sum / size / 255) * 1.6);
      });
    },
    /** True if someone was speaking in the last 300 ms. */
    isVoiceActive() {
      return performance.now() - lastVoiceAt < 300;
    },
    close() {
      clearInterval(sampler);
      stream.getTracks().forEach((track) => track.stop());
      context.close().catch(() => {});
    },
  };
};
