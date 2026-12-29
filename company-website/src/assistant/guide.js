// What Danielle does beyond answering: a guided estimate, a business check-up, "show me",
// and handing the conversation to the team. All of it runs in the browser, in English or Kiswahili.
import { markets, whatsappLink } from '../content/markets.js';
import { addons, allPackages, formatPrice, PRICING_APPROVED } from '../content/pricing.js';
import { ask, EMAIL, score, tokens } from './danielle.js';
import { detectLanguage } from './swahili.js';

const t = (language, en, sw) => (language === 'sw' ? sw : en);
const mentions = (words, phrases) => score(words, phrases) > 0;

// ---- Instant estimate --------------------------------------------------------------------------

const option = (value, en, sw, keywords = []) => ({ value, en, sw, keywords: [en, sw, ...keywords] });
const yes = option('yes', 'Yes', 'Ndiyo', ['yeah', 'yep', 'sure', 'ndio', 'eeh', 'sawa']);
const no = option('no', 'No', 'Hapana', ['nope', 'not now', 'la']);

const step = (id, en, sw, options, onlyWhen) => ({ id, en, sw, options, onlyWhen });

const KIND = step('kind', 'What are we estimating?', 'Tunakadiria nini?', [
  option('website', 'A website', 'Tovuti', ['website', 'wavuti']),
  option('shop', 'An online shop', 'Duka la mtandaoni', ['online shop', 'ecommerce', 'sell online', 'kuuza mtandaoni']),
  option('app', 'An app', 'Programu (app)', ['mobile app', 'web app', 'app', 'programu']),
  option('pos', 'Point of sale', 'Mfumo wa mauzo', ['pos', 'till', 'stoo']),
  option('system', 'A business system', 'Mfumo wa biashara', ['crm', 'management system', 'software', 'mfumo']),
  option('ai', 'AI or automation', 'Otomatiki', ['chatbot', 'automation', 'ai']),
]);

const FLOWS = {
  website: [
    step('size', 'How big should the website be?', 'Tovuti iwe na ukubwa gani?', [
      option('web-starter', 'Up to 5 pages', 'Hadi kurasa 5', ['small', 'five', '5', 'ndogo']),
      option('web-business', 'Up to 10 pages', 'Hadi kurasa 10', ['medium', 'ten', '10', 'wastani']),
      option('web-professional', 'Advanced, with integrations', 'Ya juu, na uunganishaji', ['big', 'large', 'advanced', 'kubwa']),
    ]),
    step('payments', 'Should visitors be able to pay on it?', 'Wageni waweze kulipa kwenye tovuti?', [yes, no]),
    step('care', 'Should we maintain it for you every month?', 'Tuitunze kila mwezi?', [yes, no]),
  ],
  shop: [
    step('whatsapp', 'Should customers also reach you on WhatsApp from the shop?', 'Wateja pia wakufikie kwa WhatsApp kutoka dukani?', [yes, no]),
    step('care', 'Should we maintain it for you every month?', 'Tuitunze kila mwezi?', [yes, no]),
  ],
  app: [
    step('platform', 'A phone app, or one that runs in the browser?', 'Programu ya simu, au inayotumika kwenye kivinjari?', [
      option('mobile-app', 'Phone app', 'Ya simu', ['mobile', 'android', 'iphone', 'simu']),
      option('web-app', 'Browser app', 'Ya kivinjari', ['web', 'browser', 'kivinjari']),
    ]),
    step('payments', 'Will it take payments?', 'Itapokea malipo?', [yes, no]),
    step('dashboard', 'Do you need a dashboard with reports?', 'Unahitaji dashibodi yenye ripoti?', [yes, no]),
  ],
  pos: [
    step('setup', 'What does your shop need?', 'Duka lako linahitaji nini?', [
      option('pos-basic', 'Just selling', 'Kuuza tu', ['basic', 'selling', 'kuuza']),
      option('pos-inventory', 'Selling and stock', 'Mauzo na stoo', ['stock', 'inventory', 'bidhaa']),
      option('pos-multi', 'Several branches', 'Matawi kadhaa', ['branches', 'outlets', 'several', 'matawi']),
    ]),
    step('training', 'Should we train your staff?', 'Tuwafunze wafanyakazi wako?', [yes, no]),
  ],
  system: [
    step('scope', 'What should the system manage?', 'Mfumo usimamie nini?', [
      option('basic-management', 'One part of the business', 'Sehemu moja ya biashara', ['one', 'simple', 'moja']),
      option('crm', 'Customers', 'Wateja', ['customer', 'crm']),
      option('inventory-operations', 'Stock and operations', 'Bidhaa na shughuli', ['stock', 'inventory', 'operations']),
      option('multi-department', 'Several departments', 'Idara kadhaa', ['departments', 'several', 'idara']),
    ]),
    step('training', 'Should we train your staff?', 'Tuwafunze wafanyakazi wako?', [yes, no]),
  ],
  ai: [
    step('job', 'What should it do?', 'Ifanye nini?', [
      option('basic-workflow', 'Automate one task', 'Kazi moja iwe otomatiki', ['task', 'process', 'kazi']),
      option('whatsapp-automation', 'Handle WhatsApp messages', 'Kujibu ujumbe wa WhatsApp', ['whatsapp', 'messages', 'ujumbe']),
      option('ai-chatbot', 'A chatbot like me', 'Chatbot kama mimi', ['chatbot', 'assistant', 'msaidizi']),
    ]),
  ],
};

/** The questions for what has been chosen so far. */
const stepsFor = (flow) => (flow.type === 'checkup' ? [PROBLEM] : [KIND, ...(FLOWS[flow.answers.kind] || [])]);
const nextStep = (flow) => stepsFor(flow).find((entry) => !(entry.id in flow.answers));

const question = (flow, language, market, intro = '') => {
  const current = nextStep(flow);
  return {
    language, market, flow, mood: 'talking',
    text: `${intro}${current[language]}`,
    suggestions: [...current.options.map((entry) => entry[language]), t(language, 'Cancel', 'Acha')],
  };
};

const find = (id) => allPackages.find((entry) => entry.id === id) || addons.find((entry) => entry.id === id);

const chosenItems = ({ kind, size, platform, setup, scope, job, payments, care, whatsapp, dashboard, training }) => {
  const base = { website: size, shop: 'web-ecommerce', app: platform, pos: setup, system: scope, ai: job }[kind];
  return [
    base,
    payments === 'yes' && 'addon-gateway',
    whatsapp === 'yes' && 'addon-whatsapp',
    dashboard === 'yes' && 'addon-analytics',
    training === 'yes' && 'addon-training',
    care === 'yes' && 'addon-maintenance',
  ].filter(Boolean).map(find).filter((entry) => entry?.price);
};

const total = (items, market) => {
  const isFrom = items.some((entry) => entry.price.isFrom);
  const low = items.reduce((sum, entry) => sum + entry.price[market][0], 0);
  const high = items.reduce((sum, entry) => sum + (entry.price[market][1] ?? entry.price[market][0]), 0);
  return formatPrice({ [market]: isFrom ? [low] : [low, high], isFrom }, market);
};

const estimate = (flow, language, market) => {
  const items = chosenItems(flow.answers);
  const once = items.filter((entry) => entry.billing !== 'monthly');
  const monthly = items.filter((entry) => entry.billing === 'monthly');
  const lines = items.map((entry) => `• ${entry.name}: ${formatPrice(entry.price, market)}${entry.billing === 'monthly' ? t(language, ' per month', ' kwa mwezi') : ''}`);
  const sums = [
    `${t(language, 'Estimated total', 'Jumla inayokadiriwa')}: ${total(once, market)}`,
    monthly.length && `${t(language, 'Plus monthly', 'Pamoja na kila mwezi')}: ${total(monthly, market)}`,
  ].filter(Boolean);
  const note = PRICING_APPROVED
    ? t(language, 'This is an estimate; a written quotation confirms it.', 'Hili ni kadirio; nukuu ya maandishi italithibitisha.')
    : t(language, 'This is an estimate from proposed prices, not a final quotation.', 'Hili ni kadirio kutoka bei zinazopendekezwa, si nukuu ya mwisho.');
  const summary = `${lines.join('\n')}\n${sums.join('\n')}`;
  const message = `${t(language, 'Hello, Danielle gave me this estimate and I would like a quote:', 'Habari, Danielle amenipa kadirio hili na ningependa nukuu:')}\n${summary}`;
  return {
    language, market, flow: null, mood: 'happy', estimate: summary, priced: { kind: 'estimate', answers: flow.answers },
    text: `${t(language, 'Here’s your estimate', 'Hili ndilo kadirio lako')} (${markets[market].name}):\n${summary}\n${note}`,
    links: [
      { label: t(language, 'Send on WhatsApp', 'Tuma kwa WhatsApp'), href: whatsappLink(market, message) },
      { label: t(language, 'Use the contact form', 'Tumia fomu'), to: '/contact', enquiry: { market, message } },
    ],
    suggestions: [t(language, 'Estimate something else', 'Kadiria kitu kingine'), t(language, 'What are the payment terms?', 'Masharti ya malipo ni yapi?')],
  };
};

// ---- Business check-up -------------------------------------------------------------------------

const problem = (value, en, sw, keywords, advice) => ({ ...option(value, en, sw, keywords), advice });

const PROBLEMS = [
  problem('stock', 'I lose track of stock', 'Napoteza hesabu ya bidhaa', ['losing track of stock', 'track my stock', 'stock goes missing', 'stock disappears', 'bidhaa zinapotea', 'run out of stock'],
    { kind: 'pos', to: '/products/myduka', en: 'MyDuka, our point-of-sale and stock system (in beta), records every sale against your stock, so you can see what has moved and what is missing.', sw: 'MyDuka, mfumo wetu wa mauzo na bidhaa (beta), unarekodi kila mauzo dhidi ya bidhaa zako, ili uone kilichotoka na kinachokosekana.' }),
  problem('found', 'Customers can’t find us', 'Wateja hawatupati', ['cant find us', 'nobody knows us', 'no one finds us', 'more customers', 'not on google', 'no website', 'wateja zaidi', 'hawatujui'],
    { kind: 'website', to: '/solutions/growth', en: 'A clear website plus search work helps people find you. We describe what is done each month and never promise a ranking.', sw: 'Tovuti nzuri pamoja na kazi ya SEO inasaidia watu kukupata. Hatuahidi nafasi fulani kwenye utafutaji.' }),
  problem('payments', 'Matching payments takes hours', 'Kulinganisha malipo kunachukua muda', ['matching payments', 'reconcile', 'chasing payments', 'track payments', 'who has paid', 'nani amelipa'],
    { kind: 'system', to: '/solutions/fintech-payments', en: 'A payment reconciliation system matches money received to your records and flags what doesn’t add up.', sw: 'Mfumo wa upatanisho unalinganisha pesa zilizopokelewa na kumbukumbu zako na kuonyesha zisizolingana.' }),
  problem('repeat', 'We answer the same questions all day', 'Tunajibu maswali yale yale kila siku', ['same questions', 'too many messages', 'repetitive', 'repeating work', 'manual work', 'kazi inajirudia'],
    { kind: 'ai', to: '/solutions/ai-automation', en: 'Automation can answer the routine messages and hand the unusual ones to your staff.', sw: 'Otomatiki inaweza kujibu ujumbe wa kawaida na kuwapa wafanyakazi ule usio wa kawaida.' }),
  problem('records', 'Customer records are scattered', 'Kumbukumbu za wateja zimetawanyika', ['customer records', 'records are scattered', 'forget to follow up', 'follow ups', 'paperwork', 'makaratasi'],
    { kind: 'system', to: '/solutions/business-systems', en: 'A CRM keeps every customer and follow-up in one place, so nothing depends on someone’s memory.', sw: 'CRM inaweka kila mteja na ufuatiliaji mahali pamoja, bila kutegemea kumbukumbu ya mtu.' }),
  problem('bookings', 'Bookings get mixed up', 'Uhifadhi unachanganyika', ['double booking', 'bookings get mixed', 'manage bookings', 'reservations', 'miadi inagongana'],
    { kind: 'system', to: '/products/checkinhq', en: 'CheckinHQ, our booking management tool (in beta), keeps reservations in one place.', sw: 'CheckinHQ, zana yetu ya uhifadhi (beta), inaweka miadi yote mahali pamoja.' }),
];

const PROBLEM = step('problem', 'Let’s find what fits. What’s giving you the most trouble?', 'Tutafute kinachokufaa. Ni nini kinakusumbua zaidi?', PROBLEMS);

const recommend = (picked, language, market) => ({
  language, market, flow: null, mood: 'talking', topic: picked.advice.kind === 'ai' ? 'ai' : picked.advice.kind === 'pos' ? 'pos' : null,
  text: `${t(language, 'Here’s what I’d suggest. ', 'Hivi ndivyo ningeshauri. ')}${picked.advice[language]}`,
  links: [
    { label: t(language, 'Read more', 'Soma zaidi'), to: picked.advice.to },
    { label: t(language, 'Talk to the team', 'Ongea na timu'), href: whatsappLink(market, `Hello, my business problem: ${picked.en}`) },
  ],
  estimateKind: picked.advice.kind,
  suggestions: [t(language, 'Estimate this', 'Kadiria hili'), t(language, 'Another problem', 'Tatizo lingine')],
});

// ---- "Show me" ---------------------------------------------------------------------------------

const SHOW_WORDS = ['show me', 'take me to', 'go to', 'open the', 'bring up', 'navigate to', 'nionyeshe', 'nipeleke', 'fungua', 'nionee'];

const place = (to, en, sw, keywords) => ({ to, en, sw, keywords });
const PLACES = [
  place('/pricing#billing', 'how billing works', 'jinsi ya kulipa', ['payment terms', 'billing', 'deposit', 'masharti ya malipo']),
  place('/pricing#addons', 'the add-ons', 'nyongeza', ['add ons', 'addons', 'extras']),
  place('/pricing#services', 'the prices', 'bei', ['price', 'pricing', 'cost', 'bei']),
  place('/work#case-studies', 'the case studies', 'tafiti', ['case studies', 'case study']),
  place('/work#demonstrations', 'the sample builds', 'mifano', ['sample', 'demonstrations', 'examples', 'mifano']),
  place('/work/voicebridge', 'the VoiceBridge demo', 'onyesho la VoiceBridge', ['voicebridge', 'voice demo', 'receptionist', 'ai demo']),
  place('/work', 'our work', 'kazi zetu', ['your work', 'portfolio', 'projects', 'kazi zenu']),
  place('/products/myduka', 'MyDuka', 'MyDuka', ['myduka', 'my duka']),
  place('/products/payro', 'Payro', 'Payro', ['payro']),
  place('/products/checkinhq', 'CheckinHQ', 'CheckinHQ', ['checkinhq', 'checkin hq']),
  place('/products/proptrack', 'PropTrack', 'PropTrack', ['proptrack', 'prop track']),
  place('/products', 'our products', 'bidhaa zetu', ['products', 'bidhaa']),
  place('/consultancy#cybersecurity', 'cybersecurity', 'usalama wa mtandao', ['cybersecurity', 'security', 'usalama']),
  place('/consultancy#ict-training', 'training', 'mafunzo', ['training', 'mafunzo']),
  place('/consultancy', 'consultancy', 'ushauri', ['consultancy', 'consulting', 'ushauri']),
  place('/solutions', 'our solutions', 'suluhisho zetu', ['solutions', 'services', 'huduma']),
  place('/team', 'the team', 'timu', ['team', 'founder', 'timu']),
  place('/opportunities', 'opportunities', 'nafasi', ['opportunities', 'jobs', 'internship', 'ajira']),
  place('/contact', 'the contact page', 'ukurasa wa mawasiliano', ['contact', 'mawasiliano']),
  place('/about', 'about us', 'kuhusu sisi', ['about', 'kuhusu']),
];

// ---- Handing the chat to the team --------------------------------------------------------------

/** A short note of the chat. The visitor sees it and sends it themselves. */
export const handover = (messages, language, market) => {
  const asked = messages.filter((message) => message.role === 'visitor').slice(-6).map((message) => `- ${message.text.slice(0, 120)}`);
  const quoted = [...messages].reverse().find((message) => message.estimate)?.estimate;
  const note = [
    t(language, 'Hello, I was chatting with Danielle on your website.', 'Habari, nilikuwa naongea na Danielle kwenye tovuti yenu.'),
    asked.length && `${t(language, 'I asked about:', 'Niliuliza kuhusu:')}\n${asked.join('\n')}`,
    quoted && `${t(language, 'My estimate:', 'Kadirio langu:')}\n${quoted}`,
  ].filter(Boolean).join('\n\n');
  return {
    language, mood: 'happy',
    text: `${t(language, 'Here’s what I’ll pass on. You send it, so you stay in control:', 'Hiki ndicho kitakachotumwa. Wewe ndiye unayetuma:')}\n\n${note}`,
    links: [
      { label: t(language, 'Send on WhatsApp', 'Tuma kwa WhatsApp'), href: whatsappLink(market, note) },
      { label: t(language, 'Send by email', 'Tuma kwa barua pepe'), href: `mailto:${EMAIL}?subject=${encodeURIComponent('Enquiry from the website chat')}&body=${encodeURIComponent(note)}` },
      { label: t(language, 'Use the contact form', 'Tumia fomu'), to: '/contact', enquiry: { market, message: note } },
    ],
  };
};

// ---- "Anything else?" "No." ----------------------------------------------------------------------

const NOTHING_MORE = /^(?:(?:ok|okay|alright|sawa) )?(?:no|nope|nah|not really|not now|nothing|nothing else|no thanks|no thank you|thats all|that is all|thats it|im good|am good|im fine|im okay|all good|hapana|hakuna|hakuna kitu|ni hayo tu|hayo tu|inatosha)(?: (?:thanks|thank you|asante|for now|kwa sasa))*$/;
const SWAHILI_NO = /hapana|hakuna|hayo|inatosha|asante|sawa/;

// ---- Switching currency, country or language ---------------------------------------------------

// Naming a currency or country switches it. (M-Pesa alone doesn't: it only describes a payment.)
const MARKET_WORDS = { ke: ['kenya', 'kenyan', 'nairobi', 'kes', 'ksh', 'kshs'], ug: ['uganda', 'ugandan', 'kampala', 'ugx', 'ushs'] };
const LANGUAGE_WORDS = { sw: ['kiswahili', 'swahili'], en: ['english', 'kiingereza'] };

// What can be left over when someone is only asking to switch.
const FILLER = new Set(('a am an and are back based can change convert currency do for from give go how i im in instead is it its me money much my now of on ok okay our please same see shillings show speak switch talk that the them then this to us use want we what whats with you your answer reply about prices price amount '
  + 'ni bei gani ngapi kwa niko tuko niambie nipe badilisha tumia ongea jibu hiyo hizo iko weka sasa tafadhali pesa shilingi ya za').split(' '));

const named = (text, groups) => {
  const said = String(text).toLowerCase().replace(/[’']/g, '').split(/[^\p{L}]+/u).filter(Boolean);
  const key = Object.keys(groups).find((name) => said.some((word) => groups[name].includes(word)));
  const switchesOnly = said.every((word) => FILLER.has(word) || Object.values(groups).flat().includes(word));
  return { key, switchesOnly };
};

/** The price list or estimate she last gave, worked out again for another currency or language. */
const again = (priced, language, market) => {
  if (priced.kind === 'estimate') return estimate({ type: 'estimate', answers: priced.answers }, language, market);
  const phrase = { website: 'website', ecommerce: 'online shop', mobile: 'mobile app', pos: 'pos', payments: 'payment integration', systems: 'crm', ai: 'chatbot', seo: 'seo' }[priced.id];
  return { ...ask(`price ${phrase}`, { market, language }), flow: null };
};

// ---- One turn of the conversation --------------------------------------------------------------

const KIND_OF_TOPIC = { website: 'website', ecommerce: 'shop', mobile: 'app', pos: 'pos', systems: 'system', ai: 'ai' };

const KIND_WORDS = {
  website: ['website', 'tovuti', 'wavuti'], shop: ['online shop', 'online store', 'ecommerce', 'duka la mtandaoni'], app: ['app', 'mobile app', 'programu ya simu'],
  pos: ['point of sale', 'pos', 'mfumo wa mauzo'], system: ['business system', 'crm', 'management system', 'mfumo wa biashara'], ai: ['chatbot', 'automation', 'otomatiki'],
};
const kindIn = (words) => Object.keys(KIND_WORDS)
  .map((kind) => [kind, score(words, KIND_WORDS[kind])])
  .filter(([, points]) => points)
  .sort((a, b) => b[1] - a[1])[0]?.[0];

const pickOption = (options, words) => options
  .map((entry) => [entry, score(words, entry.keywords)])
  .filter(([, points]) => points)
  .sort((a, b) => b[1] - a[1])[0]?.[0];

const turn = (text, state) => {
  const words = tokens(text);
  const { language, market } = state;

  const start = (kind) => {
    const flow = { type: 'estimate', answers: kind ? { kind } : {} };
    return question(flow, language, market, t(language, 'Let’s work it out. ', 'Tupige hesabu. '));
  };

  if (state.flow) {
    if (mentions(words, ['cancel', 'stop', 'never mind', 'acha', 'ghairi'])) {
      return { language, flow: null, mood: 'talking', text: t(language, 'No problem, we’ll leave it there. What else can I do?', 'Sawa, tumeacha. Nikusaidie nini kingine?') };
    }
    const current = nextStep(state.flow);
    const picked = pickOption(current.options, words);
    if (picked) {
      if (state.flow.type === 'checkup') return recommend(picked, language, market);
      const flow = { ...state.flow, answers: { ...state.flow.answers, [current.id]: picked.value } };
      return nextStep(flow) ? question(flow, language, market) : estimate(flow, language, market);
    }
    // A bare "ok" is not an answer: ask the same question again.
    if (/^(ok|okay|alright|all right|sure|sawa|haya|got it)[.! ]*$/i.test(text.trim())) {
      return question(state.flow, language, market, t(language, 'Okay. ', 'Sawa. '));
    }
    // A question in the middle of it: answer it, then come back to the one waiting.
    const aside = ask(text, { market, topic: state.topic, language });
    const waiting = question(state.flow, aside.language, market);
    return { ...aside, flow: state.flow, text: `${aside.text}\n\n${t(aside.language, 'Back to it:', 'Turudi:')} ${waiting.text}`, suggestions: waiting.suggestions };
  }

  if (mentions(words, ['send this chat', 'send this to the team', 'send to the team', 'pass this on', 'tuma mazungumzo', 'tuma kwa timu'])) {
    return { handover: true, language };
  }
  if (mentions(words, ['estimate this', 'kadiria hili'])) return start(state.estimateKind || KIND_OF_TOPIC[state.topic]);
  if (mentions(words, ['estimate', 'estimation', 'quote my project', 'quote for my', 'cost me', 'price my', 'kadiria', 'kadirio', 'makadirio'])) {
    return start(mentions(words, ['something else', 'kitu kingine']) ? undefined : kindIn(words));
  }
  if (mentions(words, ['what does my business need', 'what do i need', 'help me choose', 'which service', 'check up', 'checkup', 'not sure what', 'another problem', 'inahitaji nini', 'nisaidie kuchagua', 'tatizo lingine'])) {
    return question({ type: 'checkup', answers: {} }, language, market);
  }
  const trouble = pickOption(PROBLEMS, words);
  if (trouble) return recommend(trouble, language, market);

  if (mentions(words, SHOW_WORDS)) {
    // "Show me prices for websites": give those prices here, and open the page too.
    if (kindIn(words) && mentions(words, ['price', 'cost', 'bei'])) {
      return { ...ask(text, { market, topic: state.topic, language }), flow: null, estimateKind: kindIn(words), go: '/pricing#services' };
    }
    const target = pickOption(PLACES, words);
    if (target) {
      return {
        language, flow: null, mood: 'happy', go: target.to,
        text: t(language, `Sure, opening ${target.en}. 👉`, `Sawa, nafungua ${target.sw}. 👉`),
        links: [{ label: t(language, 'Open again', 'Fungua tena'), to: target.to }],
      };
    }
  }

  const answer = ask(text, { market, topic: state.topic, language });
  const kind = KIND_OF_TOPIC[answer.topic];
  // After a price or a "yes we do that", offer to work out their own figure.
  const offer = kind && [t(answer.language, 'Estimate this', 'Kadiria hili'), ...(answer.suggestions || []).slice(0, 2)];
  return { ...answer, flow: null, estimateKind: kind, suggestions: offer || answer.suggestions };
};

/**
 * Takes what the visitor said and the conversation so far ({ market, topic, language, flow,
 * estimateKind, priced }) and returns Danielle's reply. `switchMarket` asks the site to change country.
 */
export const converse = (text, state) => {
  const country = named(text, MARKET_WORDS);
  const tongue = named(text, LANGUAGE_WORDS);
  const language = tongue.key || detectLanguage(text, state.language);
  const market = country.key || state.market;
  const switching = { switchMarket: country.key };
  const onlySwitching = (country.key || tongue.key) && named(text, { ...MARKET_WORDS, ...LANGUAGE_WORDS }).switchesOnly;
  // "Show me the Uganda prices" with nothing priced yet is still a request to see the page.
  const wantsPage = mentions(tokens(text), SHOW_WORDS);

  // With no question of hers waiting, "no" means they are finished.
  const said = text.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}]+/gu, ' ').trim();
  if (!state.flow && NOTHING_MORE.test(said)) {
    const closing = SWAHILI_NO.test(said) ? 'sw' : state.language;
    return {
      language: closing, flow: null, mood: 'happy', done: true,
      text: t(closing, 'Alright, glad I could help! I’m here whenever you need me.', 'Sawa, nimefurahi kukusaidia! Niko hapa wakati wowote ukinihitaji.'),
    };
  }

  if (onlySwitching && !(wantsPage && !state.priced)) {
    const done = country.key
      ? t(language, `Done, ${markets[market].name} it is: prices in ${markets[market].currency}.`, `Sawa, ${markets[market].name}: bei kwa ${markets[market].currency}.`)
      : t(language, 'Sure, English it is.', 'Sawa, tuongee Kiswahili.');
    if (state.flow) {
      const waiting = question(state.flow, language, market, `${done} `);
      return { ...waiting, ...switching };
    }
    if (state.priced) {
      const repeat = again(state.priced, language, market);
      return { ...repeat, ...switching, text: `${done}\n\n${repeat.text}` };
    }
    return {
      ...switching, language, flow: null, mood: 'happy',
      text: `${done} ${t(language, 'What would you like to know?', 'Ungependa kujua nini?')}`,
      suggestions: language === 'sw' ? ['Tovuti ni bei gani?', 'Kadiria mradi wangu'] : ['How much is a website?', 'Estimate my project'],
    };
  }

  return { ...turn(text, { ...state, language, market }), ...switching };
};
