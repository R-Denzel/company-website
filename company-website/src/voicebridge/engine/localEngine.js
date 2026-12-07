// Conversation engine that runs entirely in the browser.
// It understands a caller with keyword intents and slot filling over each business's
// approved knowledge, keeps context between turns, refuses to guess, and hands over to
// staff when it should. No network calls and no AI service: it is predictable on purpose.
import { callbackFlow, commonKnowledge, inSentence, urgentCallbackFlow } from '../scenarios.js';
import { mentions, normalise, readChoice, readDate, readEmail, readName, readNumber, readPhone, readText, readTime, readYesNo, wantsToSkip } from '../parse.js';
import { addEvent, createLedger, newTurn } from './ledger.js';

const QUESTION_START = /^(what|what's|whats|when|where|how|who|which|why|do|does|is|are|can|could|will|would|should|have|has|tell me|i want to know|i'd like to know)\b/;
const GREETINGS = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'greetings', 'jambo', 'habari'];
const THANKS = ['thank you', 'thanks', 'thank u', 'asante', 'cheers', 'appreciate it', 'great', 'perfect', 'wonderful'];
const GOODBYE = ['bye', 'goodbye', 'good bye', 'that is all', "that's all", 'thats all', 'nothing else', "that's everything", 'that is everything', "that's it", 'that will be all', 'end the call', 'hang up', 'no more questions'];
const HUMAN = ['human', 'real person', 'a person', 'speak to someone', 'talk to someone', 'speak with someone', 'speak to a person', 'talk to a person', 'member of staff', 'staff member', 'manager', 'operator', 'call me back', 'callback', 'call back', 'transfer me', 'receptionist please'];

const OFFERS = {
  booking: 'Would you like me to request an appointment for you?',
  reservation: 'Would you like me to take your dates and pass them to reservations?',
  consultation: 'Would you like me to arrange a free consultation?',
  callback: 'Would you like a member of the team to call you back?',
};

const RETRY = {
  name: 'Sorry, I didn’t catch the name. Could you say it again?',
  phone: 'I didn’t get a full phone number. Could you say it again, digit by digit?',
  email: 'I couldn’t make out the email address. Could you spell it, or say skip?',
  date: 'Which day did you mean? For example tomorrow, Friday, or the 12th of December.',
  checkOut: 'When will you be checking out? A date or a number of nights is fine.',
  guests: 'How many people will be staying?',
  time: 'Morning, afternoon or a particular time?',
};

// Words a caller uses to say which detail to correct.
const DETAIL_WORDS = {
  name: ['name', 'spelling', 'spelt', 'spelled'],
  phone: ['phone', 'number', 'mobile', 'telephone'],
  email: ['email', 'e-mail', 'address'],
  preferredDate: ['date', 'day'],
  preferredTime: ['time', 'morning', 'afternoon', 'evening'],
  checkIn: ['check in', 'check-in', 'arrival', 'arrive', 'arriving'],
  checkOut: ['check out', 'check-out', 'leave', 'leaving', 'departure', 'nights'],
  guests: ['guests', 'people', 'persons', 'adults'],
  roomType: ['room'],
  service: ['service'],
  company: ['business', 'company'],
  visitType: ['visit', 'type', 'reason'],
  topic: ['reason', 'about', 'topic'],
};

const NIGHT_WORDS = { one: 1, a: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, week: 7, fortnight: 14 };

const readNights = (text) => {
  const clean = normalise(text);
  if (mentions(clean, ['a week', 'one week'])) return 7;
  if (mentions(clean, ['two weeks', 'a fortnight', 'fortnight'])) return 14;
  const match = clean.match(/\b(\d{1,2}|one|a|two|three|four|five|six|seven|eight|nine|ten)\s+nights?\b/);
  if (!match) return null;
  return Number(match[1]) || NIGHT_WORDS[match[1]] || null;
};

// "for two people", "3 guests", "the two of us".
const readGuests = (text) => {
  const clean = normalise(text);
  const match = clean.match(/\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)\s+(people|persons|guests|adults|of us|pax)\b/);
  if (match) return readNumber(match[1]);
  if (mentions(clean, ['just me', 'only me', 'myself', 'travelling alone', 'traveling alone'])) return 1;
  if (mentions(clean, ['me and my wife', 'me and my husband', 'me and my partner', 'my wife and i', 'my husband and i', 'the two of us', 'a couple'])) return 2;
  return null;
};

/** Every date mentioned, in order: "from Friday to Sunday" gives two. */
const readAllDates = (text, reference) => {
  const found = [];
  let anchor = reference;
  normalise(text).split(/\b(?:to|until|till|through|and|then)\b|\s-\s/).forEach((piece) => {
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
  const flows = { ...scenario.flows, callback: callbackFlow, urgentCallback: urgentCallbackFlow };
  const knowledge = [
    ...scenario.knowledge,
    ...commonKnowledge.map((item) => ({ ...item, answer: typeof item.answer === 'function' ? item.answer(scenario) : item.answer })),
  ];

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
      case 'text': return readText(text.replace(/^\s*(it's |it is )?(about|regarding|concerning)\s+/i, ''));
      case 'guests': {
        const count = readGuests(text) || readNumber(text);
        if (!count) return null;
        if (count > 12) return { error: 'For groups larger than 12, our events team handles the booking. How many will be in your group, or shall I note it as a group booking for 12?' };
        return `${count} ${count === 1 ? 'guest' : 'guests'}`;
      }
      case 'date': {
        const date = readDate(text, today());
        if (!date) return null;
        if (scenario.closedDays?.includes(date.weekday)) return { error: `${scenario.closedDayMessage} Which other day would work for you?` };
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
        if (date.iso <= s.dates.checkIn) return { error: `Check-out needs to be after your check-in on ${values.checkIn}. When will you be leaving?` };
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
      const ask = resuming || plain ? slot.ask.replace(/^(Of course|Lovely|Happy to arrange that)\.\s*/, '') : slot.ask;
      turn.say.push(resuming ? `Now, back to your ${current.label}. ${ask}` : ask);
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
      .map((slot) => (slot.type === 'date' ? values[slot.key] : inSentence(values[slot.key])));
    if (noted.length) turn.say.push(`Certainly. I’ve noted ${noted.join(', ')}.`);
    turn.say.push(...notes);
    askNext(turn, { plain: notes.length > 0 || noted.length > 0 });
  };

  const finish = (turn) => {
    const current = flow();
    ledger.completeFlow(turn, current, s.flowId);
    turn.say.push(current.done(values, scenario));
    turn.say.push('Is there anything else I can help you with?');
    s.flowId = null;
    s.pending = null;
    s.confirming = false;
    s.offer = { type: 'anythingElse' };
  };

  const closeCall = (turn) => {
    turn.say.push(`Thank you for calling ${scenario.business.name}. Have a lovely day. Goodbye.`);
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
      turn.say.push('Is there anything else I can help with?');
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
      turn.say.push('This call has ended. Start a new demonstration to talk again.');
      return turn;
    }
    if (!clean) {
      turn.say.push('Sorry, I didn’t catch that. Could you say it again?');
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
        turn.say.push(`Before you go, I haven’t finished your ${flow().label}, so the team won’t be able to follow it up.`);
      }
      closeCall(turn);
      return turn;
    }
    if (mentions(clean, HUMAN) && !['callback', 'urgentCallback'].includes(s.flowId) && !(s.flowId && mentions(clean, ['consultant']))) {
      addEvent(turn, 'handover', 'Caller asked for a person', 'Collecting details for a staff callback');
      turn.say.push(`I’ll arrange for ${scenario.business.team} to call you back.`);
      s.confirming = false;
      startFlow(turn, 'callback');
      turn.say.splice(1, 1, turn.say[1].replace(/^Of course\.\s*/, ''));
      return turn;
    }

    const isQuestion = QUESTION_START.test(clean) || text.trim().endsWith('?');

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
        turn.say.push('No problem. Which detail should I change?');
        return turn;
      }
      const items = matchKnowledge(clean);
      if (items.length) {
        answer(turn, items, { withOffer: false });
        turn.say.push(flow().confirm(values, scenario));
        return turn;
      }
      turn.say.push(`Sorry, I just need a yes or no. ${flow().confirm(values, scenario)}`);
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
      turn.say.push(`Which part should I change? For example the ${flow().slots.slice(0, 3).map((item) => ledger.labelFor(item.key).toLowerCase()).join(', the ')}.`);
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
        turn.say.push('I’m having trouble catching that, and I don’t want to get it wrong. Would you like a member of the team to call you back instead?');
        s.pending = null;
        s.offer = { type: 'flow', id: 'callback' };
        return turn;
      }
      const options = slot.options ? `Sorry, which would you like: ${slot.options.map((option) => option.label.toLowerCase()).join(', ')}?` : null;
      turn.say.push(RETRY[slot.type] || options || `Sorry, could you say that another way? ${slot.ask}`);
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
          turn.say.push('No problem. Is there anything else I can help with?');
          s.offer = { type: 'anythingElse' };
        }
        return turn;
      }
      if (reply === 'yes' && offer.type === 'anythingElse' && clean.split(' ').length <= 2) {
        turn.say.push('Of course. What else can I help you with?');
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
      turn.say.push(`Hello! You’re through to ${scenario.business.name}. How can I help you today?`);
      return turn;
    }
    if (mentions(clean, THANKS) && clean.split(' ').length <= 5) {
      turn.say.push('You’re welcome. Is there anything else I can help with?');
      s.offer = { type: 'anythingElse' };
      return turn;
    }

    // 8. Not something the assistant knows. Say so, and offer a person.
    ledger.noteUnknown(turn, sentence(text));
    turn.say.push(`I’m sorry, I don’t have approved information about that, and I’d rather not guess. ${OFFERS.callback}`);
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
