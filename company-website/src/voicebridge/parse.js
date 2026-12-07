// Pulls structured details out of what a caller says or types.
// Speech recognition writes numbers, emails and dates in many shapes, so each reader accepts several.

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
// Kiswahili, in the same order. Callers mix languages, so both are always read.
const SW_WEEKDAYS = ['jumapili', 'jumatatu', 'jumanne', 'jumatano', 'alhamisi', 'ijumaa', 'jumamosi'];
const SW_MONTHS = ['januari', 'februari', 'machi', 'aprili', 'mei', 'juni', 'julai', 'agosti', 'septemba', 'oktoba', 'novemba', 'desemba'];
const SW_DIGITS = { sifuri: 0, sufuri: 0, moja: 1, mbili: 2, tatu: 3, nne: 4, tano: 5, sita: 6, saba: 7, nane: 8, tisa: 9 };
const NUMBER_WORDS = {
  zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, a: 1, an: 1, single: 1, couple: 2,
  mmoja: 1, moja: 1, wawili: 2, mbili: 2, watatu: 3, tatu: 3, wanne: 4, nne: 4, watano: 5, tano: 5, sita: 6, saba: 7, wanane: 8, nane: 8, tisa: 9, kumi: 10,
};

export const normalise = (text) => String(text || '')
  .toLowerCase()
  .replace(/[’']/g, "'")
  .replace(/[^\p{L}\p{N}@.+'\s/-]/gu, ' ')
  .replace(/\s+/g, ' ')
  .trim();

/** True when any of the phrases appears as whole words. */
export const mentions = (text, phrases) => phrases.some((phrase) => {
  const pattern = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  return new RegExp(`(^|[^\\p{L}])${pattern}($|[^\\p{L}])`, 'u').test(text);
});

const YES = ['yes', 'yeah', 'yep', 'yup', 'sure', 'correct', 'right', 'that is right', "that's right", 'ok', 'okay', 'please', 'go ahead', 'sounds good', 'perfect', 'absolutely', 'of course', 'please do', 'that works', 'confirm', 'exactly',
  'ndiyo', 'ndio', 'naam', 'sawa', 'sawa sawa', 'ni sawa', 'sahihi', 'ni sahihi', 'kweli', 'bila shaka', 'tafadhali', 'endelea', 'haya', 'eeh', 'ehe', 'ee', 'peleka', 'thibitisha'];
const NO = ['not right', 'no', 'nope', 'not really', 'not now', 'no thanks', 'no thank you', 'wrong', 'incorrect', "that's wrong", 'not correct', 'change', "don't", 'do not', 'nah',
  'hapana', 'siyo', 'sio', 'si sahihi', 'sio sahihi', 'si sawa', 'sio sawa', 'si hivyo', 'sio hivyo', 'hapana asante', 'badilisha', 'sitaki', 'la hasha', 'umekosea'];

/** 'yes', 'no' or null. Checks 'no' first so "no, that's not right" is not read as agreement. */
export const readYesNo = (text) => {
  const clean = normalise(text);
  if (mentions(clean, NO)) return 'no';
  if (mentions(clean, YES)) return 'yes';
  return null;
};

const SKIP = ['skip', 'no email', "don't have", 'do not have', 'none', 'rather not', 'prefer not', 'not needed', 'no need', 'pass', 'ruka', 'sina barua pepe', 'sina email', 'sina', 'hakuna', 'sitaki', 'haihitajiki', 'hapana asante'];
export const wantsToSkip = (text) => mentions(normalise(text), SKIP);

/** Turns spoken digits ("seven seven four") into numerals. */
const digitsFromWords = (text) => text.replace(/\b(zero|oh|one|two|three|four|five|six|seven|eight|nine)\b/g, (word) => String(NUMBER_WORDS[word]));

export const readPhone = (text) => {
  let clean = digitsFromWords(normalise(text))
    .replace(/\b(sifuri|sufuri|moja|mbili|tatu|nne|tano|sita|saba|nane|tisa)\b/g, (word) => String(SW_DIGITS[word]))
    .replace(/\b(plus|jumlisha)\b/g, '+');
  clean = clean.replace(/\b(double|triple)\s+(\d)/g, (match, kind, digit) => digit.repeat(kind === 'double' ? 2 : 3));
  const match = clean.match(/\+?\d[\d\s-]{6,}\d/);
  if (!match) return null;
  const digits = match[0].replace(/[^\d+]/g, '');
  const count = digits.replace('+', '').length;
  if (count < 9 || count > 15) return null;
  // Group for reading back: +256 774 861 658, 0774 861 658 or 774 861 658.
  const body = digits.replace('+', '');
  const pretty = body.length === 10 && body.startsWith('0')
    ? `${body.slice(0, 4)} ${body.slice(4, 7)} ${body.slice(7)}`
    : body.match(/\d{1,3}/g).join(' ');
  return digits.startsWith('+') ? `+${pretty}` : pretty;
};

export const readEmail = (text) => {
  const spoken = ` ${String(text || '').toLowerCase()} `
    .replace(/\s+at\s+/g, '@')
    .replace(/\s+(dot|nukta|doti)\s+/g, '.')
    .replace(/\s+(underscore)\s+/g, '_')
    .replace(/\s+(dash|hyphen)\s+/g, '-');
  const match = spoken.replace(/\s*@\s*/g, '@').replace(/\s*\.\s*(?=[a-z])/g, '.').match(/[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}/);
  return match ? match[0] : null;
};

// Phrases that introduce a name wherever they appear.
const NAME_PATTERNS = [
  /\bmy name is ([\p{L}' -]{2,40})/u,
  /\bmy name's ([\p{L}' -]{2,40})/u,
  /\bcall me ([\p{L}' -]{2,40})/u,
  /\bname is ([\p{L}' -]{2,40})/u,
  /\bjina langu ni ([\p{L}' -]{2,40})/u,
  /\bjina lake ni ([\p{L}' -]{2,40})/u,
  /\bninaitwa ([\p{L}' -]{2,40})/u,
  /\bnaitwa ([\p{L}' -]{2,40})/u,
  /\banaitwa ([\p{L}' -]{2,40})/u,
];
// Phrases that only introduce a name straight after the assistant asks for one
// ("I'm having chest pain" is not a name).
const ANSWER_PATTERNS = [
  /\bthis is ([\p{L}' -]{2,40})/u,
  /\bi am ([\p{L}' -]{2,40})/u,
  /\bi'm ([\p{L}' -]{2,40})/u,
  /\bit's ([\p{L}' -]{2,40})/u,
  /\bit is ([\p{L}' -]{2,40})/u,
  /\bmimi ni ([\p{L}' -]{2,40})/u,
  /^ni ([\p{L}' -]{2,40})/u,
];
// Words that follow "I'm" without being a name: "I'm looking for", "I'm not sure".
const NOT_NAMES = ['looking', 'calling', 'trying', 'not', 'just', 'interested', 'wondering', 'here', 'fine', 'good', 'well', 'okay', 'ok', 'sorry', 'sure', 'a', 'the', 'in', 'from', 'feeling', 'having', 'going', 'planning', 'booking', 'still', 'available', 'free', 'pregnant', 'sick', 'bleeding', 'worried', 'urgent', 'about', 'for', 'an', 'after', 'asking', 'enquiring', 'inquiring', 'ready', 'travelling', 'traveling', 'staying', 'coming', 'arriving', 'thinking', 'hoping', 'wanting', 'needing', 'yes', 'no',
  'mgonjwa', 'sawa', 'mimi', 'ndiyo', 'ndio', 'hapana', 'nataka', 'ninataka', 'nina', 'sina', 'hapa', 'mzima', 'salama', 'mjamzito', 'kuuliza', 'ni', 'na', 'sijui', 'kweli', 'mteja', 'mgeni'];
const STOP_AFTER_NAME = /\b(and|my|i|phone|number|email|calling|please|from|with|i'm|the|na|namba|nambari|simu|barua|tafadhali|kutoka)\b.*$/;

const titleCase = (value) => value.replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());

/**
 * Reads a name. With `isExpected` (the assistant just asked for it), a short reply such as
 * "Grace Nakato" counts as a name even without "my name is".
 */
export const readName = (text, { isExpected = false } = {}) => {
  const clean = normalise(text).replace(/[.]/g, ' ');
  for (const pattern of isExpected ? [...NAME_PATTERNS, ...ANSWER_PATTERNS] : NAME_PATTERNS) {
    const match = clean.match(pattern);
    if (match) {
      const candidate = match[1].replace(STOP_AFTER_NAME, '').trim();
      const words = candidate.split(' ').filter(Boolean);
      if (words.length && words.length <= 4 && !NOT_NAMES.includes(words[0])) return titleCase(words.join(' '));
    }
  }
  if (!isExpected) return null;
  const bare = clean.replace(/^(yes|yeah|sure|okay|ok|it is|it's|its|um|uh|er|ndiyo|ndio|sawa|eeh|ni|mimi ni|naitwa)\s+/g, '').replace(STOP_AFTER_NAME, '').trim();
  const words = bare.split(' ').filter(Boolean);
  if (words.length >= 1 && words.length <= 4 && !/\d/.test(bare) && !NOT_NAMES.includes(words[0])) return titleCase(bare);
  return null;
};

export const readNumber = (text) => {
  const clean = normalise(text);
  const digit = clean.match(/\b(\d{1,2})\b/);
  if (digit) return Number(digit[1]);
  const word = Object.keys(NUMBER_WORDS).find((key) => key.length > 2 && mentions(clean, [key]));
  if (word) return NUMBER_WORDS[word];
  if (mentions(clean, ['just me', 'myself', 'only me', 'alone', 'solo', 'peke yangu', 'mimi tu'])) return 1;
  if (mentions(clean, ['my wife', 'my husband', 'my partner', 'two of us', 'us two', 'mke wangu', 'mume wangu', 'sisi wawili'])) return 2;
  return null;
};

const atNoon = (date) => {
  const copy = new Date(date);
  copy.setHours(12, 0, 0, 0);
  return copy;
};

const addDays = (date, days) => {
  const copy = atNoon(date);
  copy.setDate(copy.getDate() + days);
  return copy;
};

const ordinal = '(\\d{1,2})(?:st|nd|rd|th)?';

/**
 * Reads a date relative to `today`. Returns { iso, label } or null.
 * Accepts: today, tomorrow, day after tomorrow, (next) Monday, 12 December, December 12th, the 15th, 12/12.
 */
export const readDate = (text, today = new Date()) => {
  const clean = normalise(text);
  const base = atNoon(today);
  let date = null;

  if (mentions(clean, ['day after tomorrow', 'kesho kutwa', 'keshokutwa'])) date = addDays(base, 2);
  else if (mentions(clean, ['tomorrow', 'tommorow', 'tomorow', 'kesho'])) date = addDays(base, 1);
  else if (mentions(clean, ['today', 'this afternoon', 'this evening', 'tonight', 'this morning', 'leo'])) date = base;
  else if (mentions(clean, ['next week', 'wiki ijayo', 'wiki inayokuja'])) date = addDays(base, 7);
  else if (mentions(clean, ['this weekend', 'the weekend', 'weekend', 'wikendi', 'mwisho wa wiki'])) date = addDays(base, (6 - base.getDay() + 7) % 7 || 7);

  if (!date) {
    const weekday = WEEKDAYS.findIndex((day, index) => mentions(clean, [day, SW_WEEKDAYS[index]]));
    if (weekday >= 0) {
      let ahead = (weekday - base.getDay() + 7) % 7;
      if (ahead === 0) ahead = 7;
      const next = mentions(clean, [`next ${WEEKDAYS[weekday]}`, `${SW_WEEKDAYS[weekday]} ijayo`, `${SW_WEEKDAYS[weekday]} inayokuja`, `${SW_WEEKDAYS[weekday]} ya wiki ijayo`]);
      if (next && ahead < 7) ahead += 7;
      date = addDays(base, ahead);
    }
  }

  if (!date) {
    const monthName = [...SW_MONTHS, ...MONTHS.map((month) => `${month}|${month.slice(0, 3)}`)].join('|');
    const monthIndex = (word) => (SW_MONTHS.includes(word) ? SW_MONTHS.indexOf(word) : MONTHS.findIndex((name) => word.startsWith(name.slice(0, 3))));
    const dayFirst = clean.match(new RegExp(`\\b${ordinal}(?:\\s+of)?\\s+(${monthName})\\b`));
    const monthFirst = clean.match(new RegExp(`\\b(${monthName})\\s+(?:the\\s+|tarehe\\s+)?${ordinal}\\b`));
    const numeric = clean.match(/\b(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?\b/);
    const theNth = clean.match(new RegExp(`\\b(?:the|tarehe)\\s+${ordinal}\\b`));
    let day;
    let month;
    if (dayFirst) [day, month] = [Number(dayFirst[1]), monthIndex(dayFirst[2])];
    else if (monthFirst) [day, month] = [Number(monthFirst[2]), monthIndex(monthFirst[1])];
    else if (numeric) [day, month] = [Number(numeric[1]), Number(numeric[2]) - 1];
    else if (theNth) {
      day = Number(theNth[1]);
      month = day >= base.getDate() ? base.getMonth() : base.getMonth() + 1;
    }
    if (day >= 1 && day <= 31 && month >= 0 && month <= 12) {
      date = atNoon(new Date(base.getFullYear(), month, day));
      // A date that has passed this year means next year.
      if (date < base) date.setFullYear(date.getFullYear() + 1);
    }
  }

  if (!date || Number.isNaN(date.getTime())) return null;
  const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const label = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
  return { iso, label, weekday: date.getDay() };
};

/** Morning, afternoon, evening or a clock time such as 10am or 2:30 pm. */
export const readTime = (text) => {
  const clean = normalise(text);
  const clock = clean.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|o'clock)\b/);
  if (clock) {
    const suffix = clock[3].startsWith('a') ? 'am' : clock[3].startsWith('p') ? 'pm' : '';
    return `${clock[1]}${clock[2] ? `:${clock[2]}` : ''}${suffix ? ` ${suffix}` : ' o’clock'}`;
  }
  // Swahili time counts from 7 am: "saa nne asubuhi" is 10 am.
  const swahili = clean.match(/\bsaa\s+(moja|mbili|tatu|nne|tano|sita|saba|nane|tisa|kumi na moja|kumi na mbili|kumi|\d{1,2})(\s+na\s+nusu)?\b/);
  if (swahili) {
    const hours = { moja: 1, mbili: 2, tatu: 3, nne: 4, tano: 5, sita: 6, saba: 7, nane: 8, tisa: 9, kumi: 10, 'kumi na moja': 11, 'kumi na mbili': 12 };
    const counted = hours[swahili[1]] || Number(swahili[1]);
    if (counted >= 1 && counted <= 12) {
      const hour = ((counted + 5) % 12) + 1;
      const later = mentions(clean, ['mchana', 'jioni', 'usiku']) || (!mentions(clean, ['asubuhi']) && (hour === 12 || hour < 7));
      return `${hour}${swahili[2] ? ':30' : ''} ${later ? 'pm' : 'am'}`;
    }
  }
  if (mentions(clean, ['morning', 'asubuhi'])) return 'Morning';
  if (mentions(clean, ['afternoon', 'lunchtime', 'after lunch', 'mchana', 'adhuhuri'])) return 'Afternoon';
  if (mentions(clean, ['evening', 'after work', 'jioni', 'usiku'])) return 'Evening';
  if (mentions(clean, ['any time', 'anytime', 'whenever', 'flexible', "doesn't matter", 'any', 'wakati wowote', 'muda wowote', 'saa yoyote', 'sijali'])) return 'Any time';
  return null;
};

/** Picks one option whose keywords appear in the text. */
export const readChoice = (text, options) => {
  const clean = normalise(text);
  return options.find((option) => mentions(clean, option.keywords))?.label || null;
};

/** Free text: keeps what the caller said, tidied, if it says something. */
export const readText = (text) => {
  const value = String(text || '').trim().replace(/\s+/g, ' ');
  if (value.split(' ').length < 1 || value.length < 2) return null;
  return value.charAt(0).toUpperCase() + value.slice(1);
};
