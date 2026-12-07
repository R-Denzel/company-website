// Conversation engine that runs entirely in the browser.
// It understands a caller with keyword intents and slot filling over each business's
// approved knowledge, keeps context between turns, refuses to guess, and hands over to
// staff when it should. No network calls and no AI service: it is predictable on purpose.
import { callbackFlow, commonKnowledge, urgentCallbackFlow } from '../scenarios.js';
import { phrasesFor } from '../language.js';
import { mentions, normalise, readChoice, readDate, readEmail, readName, readNumber, readPhone, readText, readTime, readYesNo, wantsToSkip } from '../parse.js';
import { addEvent, createLedger, newTurn } from './ledger.js';

// English and Kiswahili: callers mix both, so both are understood whatever language is chosen.
const QUESTION_START = /^(what|what's|whats|when|where|how|who|which|why|do|does|is|are|can|could|will|would|should|have|has|tell me|i want to know|i'd like to know|je|mna|mnatoa|mnafanya|mnakubali|mnaweza|naweza|ninaweza|unaweza|kuna|nini|lini|wapi|vipi)\b/;
const SW_QUESTION_WORD = /\b(gani|ngapi|wapi|lini|vipi|nini)\b/;
const GREETINGS = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'greetings', 'jambo', 'hujambo', 'habari', 'habari yako', 'mambo', 'salama', 'shikamoo', 'sasa'];
const THANKS = ['thank you', 'thanks', 'thank u', 'asante', 'asante sana', 'nashukuru', 'shukran', 'cheers', 'appreciate it', 'great', 'perfect', 'wonderful'];
const GOODBYE = ['bye', 'goodbye', 'good bye', 'that is all', "that's all", 'thats all', 'nothing else', "that's everything", 'that is everything', "that's it", 'that will be all', 'end the call', 'hang up', 'no more questions', 'kwaheri', 'kwa heri', 'ni hayo tu', 'hayo tu', 'ni hayo', 'hakuna kingine', 'sina swali lingine', 'tutaonana'];
const HUMAN = ['human', 'real person', 'a person', 'speak to someone', 'talk to someone', 'speak with someone', 'speak to a person', 'talk to a person', 'member of staff', 'staff member', 'manager', 'operator', 'call me back', 'callback', 'call back', 'transfer me', 'receptionist please', 'mtu halisi', 'binadamu', 'niongee na mtu', 'nizungumze na mtu', 'kuongea na mtu', 'mfanyakazi', 'meneja', 'nipigie', 'mnipigie', 'nipigiwe simu'];

// Words a caller uses to say which detail to correct.
const DETAIL_WORDS = {
  name: ['name', 'spelling', 'spelt', 'spelled', 'jina'],
  phone: ['phone', 'number', 'mobile', 'telephone', 'simu', 'namba', 'nambari'],
  email: ['email', 'e-mail', 'address', 'barua pepe'],
  preferredDate: ['date', 'day', 'tarehe', 'siku'],
  preferredTime: ['time', 'morning', 'afternoon', 'evening', 'muda', 'asubuhi', 'mchana', 'jioni'],
  checkIn: ['check in', 'check-in', 'arrival', 'arrive', 'arriving', 'kuingia', 'kufika'],
  checkOut: ['check out', 'check-out', 'leave', 'leaving', 'departure', 'nights', 'kuondoka', 'usiku'],
  guests: ['guests', 'people', 'persons', 'adults', 'wageni', 'watu'],
  roomType: ['room', 'chumba'],
  service: ['service', 'huduma'],
  company: ['business', 'company', 'biashara', 'kampuni'],
  visitType: ['visit', 'type', 'reason', 'ziara', 'aina'],
  topic: ['reason', 'about', 'topic', 'sababu', 'kuhusu'],
};

const NIGHT_WORDS = { one: 1, a: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, week: 7, fortnight: 14, mmoja: 1, miwili: 2, mitatu: 3, minne: 4, mitano: 5, sita: 6, saba: 7, minane: 8, tisa: 9, kumi: 10 };
const SW_COUNTS = { mmoja: 1, wawili: 2, watatu: 3, wanne: 4, watano: 5, sita: 6, saba: 7, wanane: 8, tisa: 9, kumi: 10 };

const readNights = (text) => {
  const clean = normalise(text);
  if (mentions(clean, ['a week', 'one week'])) return 7;
  if (mentions(clean, ['two weeks', 'a fortnight', 'fortnight', 'wiki mbili'])) return 14;
  if (mentions(clean, ['wiki moja', 'wiki nzima'])) return 7;
  const match = clean.match(/\b(\d{1,2}|one|a|two|three|four|five|six|seven|eight|nine|ten)\s+nights?\b/)
    || clean.match(/\b(?:usiku|siku)\s+(\d{1,2}|mmoja|miwili|mitatu|minne|mitano|sita|saba|minane|tisa|kumi)\b/);
  if (!match) return null;
  return Number(match[1]) || NIGHT_WORDS[match[1]] || null;
};

// "for two people", "3 guests", "the two of us".
const readGuests = (text) => {
  const clean = normalise(text);
  const match = clean.match(/\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)\s+(people|persons|guests|adults|of us|pax)\b/);
  if (match) return readNumber(match[1]);
  const swahili = clean.match(/\b(?:watu|wageni)\s+(\d{1,2}|mmoja|wawili|watatu|wanne|watano|sita|saba|wanane|tisa|kumi)\b/);
  if (swahili) return Number(swahili[1]) || SW_COUNTS[swahili[1]];
  if (mentions(clean, ['just me', 'only me', 'myself', 'travelling alone', 'traveling alone', 'peke yangu', 'mimi tu'])) return 1;
  if (mentions(clean, ['me and my wife', 'me and my husband', 'me and my partner', 'my wife and i', 'my husband and i', 'the two of us', 'a couple', 'mimi na mke wangu', 'mimi na mume wangu', 'mimi na mwenzangu', 'sisi wawili'])) return 2;
  return null;
};

/** Every date mentioned, in order: "from Friday to Sunday" gives two. */
const readAllDates = (text, reference) => {
  const found = [];
  let anchor = reference;
  normalise(text).split(/\b(?:to|until|till|through|and|then|hadi|mpaka|na|kisha|halafu)\b|\s-\s/).forEach((piece) => {
    const date = readDate(piece, anchor);
    if (date && !found.some((item) => item.iso === date.iso)) {
      found.push(date);
      anchor = new Date(`${date.iso}T12:00:00`);
    }
  });
  return found;
};

const sentence = (text) => text.replace(/\s+/g, ' ').trim();

export const createLocalEngine = (scenario, { now = () => new Date(), ledger: sharedLedger } = {}) => {
  const ledger = sharedLedger || createLedger(scenario);
  const P = phrasesFor(scenario.language);
  const OFFERS = P.offers;
  const RETRY = P.retry;
  const flows = { ...scenario.flows, ...(scenario.sharedFlows || { callback: callbackFlow, urgentCallback: urgentCallbackFlow }) };
  const knowledge = [
    ...scenario.knowledge,
    ...(scenario.commonKnowledge || commonKnowledge).map((item) => ({ ...item, answer: typeof item.answer === 'function' ? item.answer(scenario) : item.answer })),
  ];
  const spokenLabel = (item) => item.spokenLabel || item.label;

  const s = {
    flowId: null,
    pending: null,
    confirming: false,
    correcting: false,
    offer: null,
    misses: 0,
    dates: {},
    ended: false,
  };

  const { values } = ledger.state;
  const flow = () => flows[s.flowId];
  const slotFor = (key) => flow()?.slots.find((slot) => slot.key === key);
  const today = () => now();

  // ---- Reading one slot -------------------------------------------------------

  const readSlot = (slot, text) => {
    switch (slot.type) {
      case 'name': return readName(text, { isExpected: true });
      case 'phone': return readPhone(text);
      case 'email': return readEmail(text);
      case 'time': return readTime(text);
      case 'choice': return readChoice(text, slot.options);
      case 'choiceOrText': return readChoice(text, slot.options) || (normalise(text).split(' ').length <= 8 ? readText(text) : null);
      case 'text': return readText(text.replace(/^\s*(it's |it is |ni )?(about|regarding|concerning|kuhusu)\s+/i, ''));
      case 'guests': {
        const count = readGuests(text) || readNumber(text);
        if (!count) return null;
        if (count > 12) return { error: P.groupTooBig };
        return P.guests(count);
      }
      case 'date': {
        const date = readDate(text, today());
        if (!date) return null;
        if (scenario.closedDays?.includes(date.weekday)) return { error: P.otherDay(scenario.closedDayMessage) };
        return { value: date.label, iso: date.iso };
      }
      case 'checkOut': {
        const checkIn = s.dates.checkIn ? new Date(`${s.dates.checkIn}T12:00:00`) : today();
        const nights = readNights(text);
        if (nights) {
          const leave = new Date(checkIn);
          leave.setDate(leave.getDate() + nights);
          const date = readDate(`${leave.getDate()} ${leave.toLocaleString('en-GB', { month: 'long' })}`, checkIn);
          return date && { value: `${date.label} (${nights} ${nights === 1 ? 'night' : 'nights'})`, iso: date.iso };
        }
        const date = readDate(text, checkIn);
        if (!date) return null;
        if (date.iso <= s.dates.checkIn) return { error: P.checkOutBefore(values.checkIn) };
        return { value: date.label, iso: date.iso };
      }
      default: return null;
    }
  };

  const store = (turn, slot, result) => {
    if (result && typeof result === 'object') {
      s.dates[slot.key] = result.iso;
      ledger.setValue(turn, slot.key, result.value);
    } else {
      ledger.setValue(turn, slot.key, result);
    }
  };

  /** Picks up details a caller volunteers before being asked: "book me in tomorrow morning, I'm Grace". */
  const prefill = (turn, text) => {
    const current = flow();
    const notes = [];
    const dates = readAllDates(text, today());
    const dateSlots = current.slots.filter((slot) => slot.type === 'date' || slot.type === 'checkOut');
    dateSlots.forEach((slot, index) => {
      if (values[slot.key] !== undefined) return;
      if (slot.type === 'checkOut' && !dates[index]) {
        const nights = readNights(text);
        if (nights && s.dates.checkIn) store(turn, slot, readSlot(slot, text));
        return;
      }
      const date = dates[index];
      if (!date) return;
      if (slot.type === 'date' && scenario.closedDays?.includes(date.weekday)) {
        notes.push(scenario.closedDayMessage);
        return;
      }
      if (slot.type === 'checkOut' && date.iso <= s.dates.checkIn) return;
      store(turn, slot, { value: date.label, iso: date.iso });
    });

    current.slots.forEach((slot) => {
      if (values[slot.key] !== undefined) return;
      let found = null;
      if (slot.type === 'choice' || slot.type === 'choiceOrText') found = readChoice(text, slot.options);
      else if (slot.type === 'guests') found = readGuests(text) && readSlot(slot, text);
      else if (slot.type === 'time') {
        const time = readTime(text);
        found = time && time !== 'Any time' ? time : null;
      } else if (slot.type === 'name') found = readName(text);
      else if (slot.type === 'phone') found = readPhone(text);
      else if (slot.type === 'email') found = readEmail(text);
      if (found && !found.error) store(turn, slot, found);
    });
    return notes;
  };

  // ---- Flow control -------------------------------------------------------------

  const askNext = (turn, { resuming = false, plain = false } = {}) => {
    const current = flow();
    const slot = current.slots.find((item) => values[item.key] === undefined);
    s.misses = 0;
    if (slot) {
      s.pending = slot.key;
      const ask = resuming || plain ? slot.ask.replace(P.openers, '') : slot.ask;
      turn.say.push(resuming ? P.backTo(spokenLabel(current), ask) : ask);
      return;
    }
    s.pending = null;
    s.confirming = true;
    turn.say.push(current.confirm(values, scenario));
  };

  const startFlow = (turn, id, text = '') => {
    const next = flows[id];
    // A second request of the same kind starts fresh, keeping only who the caller is.
    if (ledger.state.completedFlows.includes(id)) {
      next.slots.forEach((slot) => {
        if (!['name', 'phone', 'email'].includes(slot.key)) ledger.clearValue(slot.key);
      });
    }
    s.flowId = id;
    s.offer = null;
    ledger.openFlow(turn, next);
    if (id === 'callback' && values.topic === undefined) {
      const question = ledger.state.unknown.at(-1);
      if (question) ledger.setValue(turn, 'topic', `your question, “${question}”`);
    }
    const before = new Set(Object.keys(values));
    const notes = text ? prefill(turn, text) : [];
    // Acknowledge details the caller gave up front, so they know they were heard.
    const noted = next.slots
      .filter((slot) => !before.has(slot.key) && values[slot.key] !== undefined && !['name', 'phone', 'email'].includes(slot.key))
      .map((slot) => P.notedValue(values[slot.key], slot.type));
    if (noted.length) turn.say.push(P.noted(noted));
    turn.say.push(...notes);
    askNext(turn, { plain: notes.length > 0 || noted.length > 0 });
  };

  const finish = (turn) => {
    const current = flow();
    ledger.completeFlow(turn, current, s.flowId);
    turn.say.push(current.done(values, scenario));
    turn.say.push(P.anythingElse);
    s.flowId = null;
    s.pending = null;
    s.confirming = false;
    s.offer = { type: 'anythingElse' };
  };

  const closeCall = (turn) => {
    turn.say.push(P.goodbye(scenario.business.name));
    ledger.close(turn);
    turn.end = true;
    s.ended = true;
  };

  // ---- Knowledge ----------------------------------------------------------------

  const matchKnowledge = (clean) => knowledge
    .map((item) => ({
      item,
      score: item.keywords.reduce((sum, phrase) => sum + (mentions(clean, [phrase]) ? phrase.split(' ').length + 1 : 0), 0),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((entry) => entry.item);

  const answer = (turn, items, { withOffer = true } = {}) => {
    items.forEach((item) => {
      ledger.noteTopic(turn, item.topic);
      turn.say.push(item.answer);
    });
    const offerId = items.find((item) => item.offer)?.offer;
    if (withOffer && offerId && !s.flowId) {
      turn.say.push(OFFERS[offerId]);
      s.offer = { type: 'flow', id: offerId === 'callback' ? 'callback' : offerId };
    } else if (withOffer && !s.flowId) {
      turn.say.push(P.anythingElseShort);
      s.offer = { type: 'anythingElse' };
    }
  };

  const triggeredFlow = (clean) => Object.entries(scenario.flows).find(([, item]) => mentions(clean, item.triggers))?.[0];

  // ---- One caller turn ------------------------------------------------------------

  const handle = (text) => {
    const turn = newTurn();
    const clean = normalise(text);
    addEvent(turn, 'received', 'Caller message received', `“${sentence(text)}”`);

    if (s.ended) {
      turn.say.push(P.ended);
      return turn;
    }
    if (!clean) {
      turn.say.push(P.notCaught);
      return turn;
    }

    // 1. Safety first: urgent medical concerns go straight to staff.
    const guard = scenario.guards.find((item) => mentions(clean, item.keywords));
    if (guard?.flow && s.flowId !== guard.flow) {
      ledger.escalate(turn, guard.priority, guard.topic);
      turn.say.push(guard.reply);
      s.confirming = false;
      startFlow(turn, guard.flow, text);
      return turn;
    }
    if (guard?.offer) {
      addEvent(turn, 'guard', 'Medical advice request declined', 'Assistant does not diagnose or advise');
      turn.say.push(guard.reply);
      if (s.flowId) askNext(turn, { resuming: true });
      else s.offer = { type: 'flow', id: guard.offer };
      return turn;
    }

    // 2. Leaving, or asking for a person, works at any point.
    if (mentions(clean, GOODBYE) && !(s.pending && ['name', 'text'].includes(slotFor(s.pending)?.type) && clean.split(' ').length > 3)) {
      if (s.flowId && !s.confirming && values.phone === undefined) {
        turn.say.push(P.unfinished(spokenLabel(flow())));
      }
      closeCall(turn);
      return turn;
    }
    if (mentions(clean, HUMAN) && !['callback', 'urgentCallback'].includes(s.flowId) && !(s.flowId && mentions(clean, ['consultant']))) {
      addEvent(turn, 'handover', 'Caller asked for a person', 'Collecting details for a staff callback');
      turn.say.push(P.handover(scenario.business.team));
      s.confirming = false;
      startFlow(turn, 'callback');
      turn.say.splice(1, 1, turn.say[1].replace(P.openers, ''));
      return turn;
    }

    const isQuestion = QUESTION_START.test(clean) || SW_QUESTION_WORD.test(clean) || text.trim().endsWith('?');

    // 3. Confirming a request that is ready to go.
    if (s.confirming) {
      const reply = readYesNo(clean);
      const changedKey = Object.keys(DETAIL_WORDS).find((key) => slotFor(key) && mentions(clean, DETAIL_WORDS[key]));
      if (reply === 'yes' && !changedKey) {
        finish(turn);
        return turn;
      }
      if (changedKey || reply === 'no') {
        s.confirming = false;
        if (changedKey) {
          const slot = slotFor(changedKey);
          const result = readSlot(slot, text.replace(/^.*?\b(is|to|should be)\b/i, ''));
          if (result && !result.error && result !== values[changedKey]) {
            store(turn, slot, result);
            askNext(turn);
          } else {
            ledger.clearValue(changedKey);
            askNext(turn);
          }
          return turn;
        }
        s.correcting = true;
        turn.say.push(P.whichDetail);
        return turn;
      }
      const items = matchKnowledge(clean);
      if (items.length) {
        answer(turn, items, { withOffer: false });
        turn.say.push(flow().confirm(values, scenario));
        return turn;
      }
      turn.say.push(P.yesOrNo(flow().confirm(values, scenario)));
      return turn;
    }

    // 4. The caller is saying which detail to correct.
    if (s.correcting) {
      s.correcting = false;
      const key = Object.keys(DETAIL_WORDS).find((item) => slotFor(item) && mentions(clean, DETAIL_WORDS[item]));
      if (key) {
        ledger.clearValue(key);
        askNext(turn);
        return turn;
      }
      // "It should be Thursday": try every detail of the request.
      const slot = flow().slots.find((item) => {
        const result = readSlot(item, text);
        return result && !result.error && ['date', 'phone', 'email', 'guests', 'choice'].includes(item.type);
      });
      if (slot) {
        store(turn, slot, readSlot(slot, text));
        askNext(turn);
        return turn;
      }
      s.correcting = true;
      turn.say.push(P.whichPart(flow().slots.slice(0, 3).map((item) => item.key), ledger.labelFor));
      return turn;
    }

    // 5. Answering the question the assistant just asked.
    if (s.pending) {
      const slot = slotFor(s.pending);
      const items = isQuestion ? matchKnowledge(clean) : [];
      if (items.length) {
        answer(turn, items, { withOffer: false });
        askNext(turn, { resuming: true });
        return turn;
      }
      const skipping = slot.optional && (wantsToSkip(clean) || readYesNo(clean) === 'no' || (slot.skipWords && mentions(clean, slot.skipWords)));
      const result = skipping ? null : readSlot(slot, text);
      if (result?.error) {
        s.misses += 1;
        turn.say.push(result.error);
        return turn;
      }
      if (result) {
        store(turn, slot, result);
        // Pick up anything else said in the same breath: "Grace, 0772 123 456".
        prefill(turn, text);
        askNext(turn);
        return turn;
      }
      if (skipping || (slot.optional && s.misses >= 1)) {
        ledger.setValue(turn, slot.key, 'Not provided');
        askNext(turn);
        return turn;
      }
      s.misses += 1;
      if (s.misses >= 3) {
        addEvent(turn, 'handover', 'Assistant could not capture a detail', `${ledger.labelFor(slot.key)} unclear after three attempts`);
        turn.say.push(P.struggling);
        s.pending = null;
        s.offer = { type: 'flow', id: 'callback' };
        return turn;
      }
      const options = slot.options ? P.whichOption(slot.options.map((option) => option.label)) : null;
      turn.say.push(RETRY[slot.type] || options || P.anotherWay(slot.ask));
      return turn;
    }

    // 6. Replying to an offer the assistant made.
    if (s.offer) {
      const reply = readYesNo(clean);
      const offer = s.offer;
      s.offer = null;
      if (reply === 'yes' && offer.type === 'flow' && !triggeredFlow(clean) && !matchKnowledge(clean).length) {
        startFlow(turn, offer.id, text);
        return turn;
      }
      if (reply === 'no' && clean.split(' ').length <= 4) {
        if (offer.type === 'anythingElse') {
          closeCall(turn);
        } else {
          turn.say.push(P.noProblem);
          s.offer = { type: 'anythingElse' };
        }
        return turn;
      }
      if (reply === 'yes' && offer.type === 'anythingElse' && clean.split(' ').length <= 2) {
        turn.say.push(P.whatElse);
        return turn;
      }
    }

    // 7. A new request, a question, or small talk.
    const requested = triggeredFlow(clean);
    if (requested && !s.flowId) {
      startFlow(turn, requested, text);
      return turn;
    }

    const items = matchKnowledge(clean);
    if (items.length) {
      answer(turn, items);
      if (s.flowId) askNext(turn, { resuming: true });
      return turn;
    }

    if (mentions(clean, GREETINGS) && clean.split(' ').length <= 4) {
      turn.say.push(P.hello(scenario.business.name));
      return turn;
    }
    if (mentions(clean, THANKS) && clean.split(' ').length <= 5) {
      turn.say.push(P.welcome);
      s.offer = { type: 'anythingElse' };
      return turn;
    }

    // 8. Not something the assistant knows. Say so, and offer a person.
    ledger.noteUnknown(turn, sentence(text));
    turn.say.push(P.unknown(OFFERS.callback));
    s.offer = { type: 'flow', id: 'callback' };
    return turn;
  };

  const withState = (turn) => ({
    reply: turn.say.join(' '),
    events: turn.events,
    end: turn.end,
    lead: ledger.snapshot(),
  });

  return {
    kind: 'local',
    async start() {
      const turn = newTurn();
      addEvent(turn, 'session', 'Call connected', `${scenario.business.name} · ${scenario.business.kind}`);
      addEvent(turn, 'knowledge', 'Business knowledge loaded', `${scenario.knowledge.length} approved topics, ${Object.keys(scenario.flows).length} request ${Object.keys(scenario.flows).length === 1 ? 'type' : 'types'}`);
      turn.say.push(scenario.greeting);
      return withState(turn);
    },
    async respond(text) {
      return withState(handle(text));
    },
    report: () => ledger.report(),
  };
};
