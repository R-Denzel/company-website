// Danielle, the website assistant. Answers instantly in the browser from the site's own content
// (prices, products, consultancy, contacts), so nothing she says can drift from the pages.
// No network and no AI service. When she doesn't know, she says so and points to the team.
import { markets, whatsappLink } from '../content/markets.js';
import { allPackages, formatPrice, PRICING_APPROVED } from '../content/pricing.js';
import { consultancyAreas } from '../content/consultancy.js';
import { billingPolicies, billingTerms, supportPlans } from '../content/billing.js';
import { concepts } from '../content/caseStudies.js';
import { allPillars } from '../content/pillars.js';
import { teamMembers } from '../data/team.js';
import { detectLanguage, SW_KEYWORDS, SW_PRICE_WORDS, toSwahili } from './swahili.js';

export const ASSISTANT = 'Danielle';

const pick = (lines) => lines[Math.floor(Math.random() * lines.length)];
export const EMAIL = 'futuretechafrica1.0@gmail.com';

export const GREETING = `Hey there, I’m ${ASSISTANT}! 👋 I look after the front desk here. Ask me anything, get an instant estimate, or say “show me” and I’ll take you there.`;
export const STARTERS = ['Estimate my project', 'What does my business need?', 'What do you do?', 'Show me the prices'];

// ---- Understanding the question --------------------------------------------------------------

const normalise = (text) => String(text || '').toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// "websites" and "website", "pricing" and "price" should count as the same word.
const stem = (word) => (word.length > 4 ? word.replace(/(ing|es|s)$/, '').replace(/e$/, '') : word.replace(/(?<=..)s$/, ''));

// One typo (a wrong, missing, extra or swapped letter) is forgiven in longer words.
const closeEnough = (a, b) => {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start += 1;
  const rest = (word, from) => word.slice(from);
  return rest(a, start + 1) === rest(b, start + 1)
    || rest(a, start) === rest(b, start + 1)
    || rest(a, start + 1) === rest(b, start)
    || (a[start] === b[start + 1] && a[start + 1] === b[start] && rest(a, start + 2) === rest(b, start + 2));
};

// Different words people use for the same thing.
const SAME = { application: 'app', applications: 'app', apps: 'app', site: 'website', sites: 'website', webpages: 'webpage', systems: 'system', rates: 'rate' };

export const tokens = (text) => normalise(text).split(' ').filter(Boolean).map((word) => stem(SAME[word] || word));

/** How strongly the question mentions any of these phrases. Longer phrases count for more. */
export const score = (words, phrases) => phrases.reduce((total, phrase) => {
  const parts = tokens(phrase);
  const found = words.some((unused, start) => parts.every((part, offset) => words[start + offset] && closeEnough(words[start + offset], part)));
  return total + (found ? parts.length * 2 + (parts.join('').length > 6 ? 1 : 0) : 0);
}, 0);

const best = (words, list) => list
  .map((item) => ({ item, points: score(words, [...item.keywords, ...(SW_KEYWORDS[item.id] || [])]) }))
  .filter((entry) => entry.points > 0)
  .sort((a, b) => b.points - a.points)[0];

// ---- Things people ask the price of -----------------------------------------------------------

const offerings = [
  { id: 'website', name: 'websites', packages: ['web-starter', 'web-business', 'web-professional'], pillar: 'software-engineering', keywords: ['website', 'web site', 'web design', 'webpage', 'landing page'] },
  { id: 'ecommerce', name: 'an online shop', packages: ['web-ecommerce'], pillar: 'software-engineering', keywords: ['ecommerce', 'e commerce', 'online shop', 'online store', 'sell online', 'sell my products', 'products online'] },
  { id: 'mobile', name: 'web and mobile apps', packages: ['mobile-app', 'web-app'], pillar: 'software-engineering', keywords: ['app', 'mobile app', 'android', 'iphone', 'ios', 'app development', 'build an app', 'web app'] },
  { id: 'pos', name: 'point of sale', packages: ['pos-basic', 'pos-inventory', 'pos-multi'], pillar: 'fintech-payments', keywords: ['point of sale', 'pos', 'till system', 'inventory', 'stock system', 'shop system'] },
  { id: 'payments', name: 'payment integrations', packages: ['gateway-integration', 'mobile-money', 'payment-reconciliation'], pillar: 'fintech-payments', keywords: ['payment', 'mobile money', 'mpesa', 'momo', 'airtel money', 'gateway', 'fintech', 'accept payments'] },
  { id: 'systems', name: 'business systems', packages: ['basic-management', 'crm', 'inventory-operations', 'multi-department'], pillar: 'business-systems', keywords: ['crm', 'management system', 'business system', 'school system', 'booking system', 'custom software', 'software', 'system'] },
  { id: 'ai', name: 'AI and automation', packages: ['basic-workflow', 'whatsapp-automation', 'ai-chatbot'], pillar: 'ai-automation', keywords: ['chatbot', 'chat bot', 'automation', 'automate', 'ai', 'artificial intelligence', 'whatsapp bot', 'assistant like you'] },
  { id: 'seo', name: 'SEO', packages: ['seo-starter', 'seo-growth', 'seo-professional'], pillar: 'growth', keywords: ['seo', 'search engine', 'google ranking', 'rank on google', 'visibility', 'marketing'] },
];

const PRICE_WORDS = ['price', 'cost', 'how much', 'fee', 'charge', 'quote', 'quotation', 'budget', 'rate', 'expensive', 'afford', 'cheap', 'bei', 'gharama', ...SW_PRICE_WORDS];

const priceLines = (ids, market) => ids
  .map((id) => allPackages.find((entry) => entry.id === id))
  .filter(Boolean)
  .map((entry) => `• ${entry.name}: ${formatPrice(entry.price, market)}${entry.billing === 'monthly' ? ' per month' : ''}`)
  .join('\n');

const priceNote = PRICING_APPROVED ? 'These are indicative; a written quotation confirms the figure.' : 'These are proposed prices, not final quotations.';

const pricingAnswer = (offering, market) => ({
  topic: offering.id,
  priced: { kind: 'price', id: offering.id },
  text: `Prices for ${offering.name} in ${markets[market].name}:\n${priceLines(offering.packages, market)}\n${priceNote}`,
  links: [{ label: 'See all prices', to: '/pricing' }, { label: 'Ask for a quote', to: '/contact', enquiry: { market, service: offering.name } }],
  suggestions: ['What are the payment terms?', 'How do I contact you?'],
});

const offeringAnswer = (offering, market) => {
  const pillar = allPillars.find((entry) => entry.id === offering.pillar);
  return {
    topic: offering.id,
    text: `Yes, we do ${offering.name}. ${pillar.description}`,
    links: [{ label: pillar.shortName, to: `/solutions/${pillar.id}` }, { label: 'Discuss your project', to: '/contact', enquiry: { market, service: offering.name } }],
    suggestions: ['How much does it cost?', 'How do I contact you?'],
  };
};

// ---- Everything else she knows -----------------------------------------------------------------

const contactAnswer = (market) => ({
  topic: 'contact',
  text: `You can WhatsApp our ${markets[market].name} team on ${markets[market].phone}, or email ${EMAIL}.`,
  links: [
    { label: `WhatsApp ${markets[market].name}`, href: whatsappLink(market) },
    { label: 'Email us', href: `mailto:${EMAIL}` },
    { label: 'Contact form', to: '/contact' },
  ],
  suggestions: ['Where are you based?', 'What do you do?'],
});

const productAnswer = (name, text, to, extra = []) => ({
  topic: name,
  text,
  links: [{ label: `About ${name}`, to }, ...extra],
  suggestions: ['What other products do you have?', 'How do I contact you?'],
});

// Small talk, so she feels like someone and not a search box.
const chatter = [
  {
    id: 'howAreYou',
    keywords: ['how are you', 'how are you doing', 'how is your day', 'habari yako', 'whats up'],
    small: true,
    answer: () => ({ mood: 'happy', text: pick(['I’m great, thank you! No coffee needed, which saves the office money. How can I help?', 'Doing well and fully awake, as always. What brings you in today?']), suggestions: STARTERS }),
  },
  {
    id: 'joke',
    keywords: ['joke', 'make me laugh', 'something funny'],
    answer: () => ({ mood: 'happy', text: pick(['Why did the developer go broke? They used up all their cache. 😄', 'I told the server a joke. It didn’t respond: request timed out.', 'There are 10 kinds of people: those who read binary and those who don’t.']), suggestions: ['Tell me another joke', 'What do you do?'] }),
  },
  {
    id: 'compliment',
    keywords: ['you are nice', 'youre nice', 'you are cute', 'youre cute', 'you are pretty', 'beautiful', 'you are smart', 'youre smart', 'i like you', 'love you'],
    answer: () => ({ mood: 'happy', text: pick(['Aww, you’re making my pixels blush. Now, what can I help you build?', 'That’s kind of you! I’ll be smiling all day. What else can I do for you?']), suggestions: STARTERS }),
  },
  {
    id: 'complaint',
    keywords: ['you are useless', 'youre useless', 'stupid', 'not helpful', 'bad answer'],
    answer: ({ market }) => ({ mood: 'talking', text: 'Sorry about that, I’m still learning where my limits are. A real person on the team can do better than me here.', links: [{ label: `WhatsApp ${markets[market].name}`, href: whatsappLink(market) }] }),
  },
];

const topics = [
  ...chatter,
  {
    id: 'hello',
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'jambo', 'habari', 'hujambo', 'mambo'],
    small: true,
    answer: () => ({ mood: 'happy', text: pick(['Hello hello! What can I do for you?', 'Hey! Great to see you. What are you working on?', 'Karibu! What would you like to know?']), suggestions: STARTERS }),
  },
  {
    id: 'thanks',
    keywords: ['thank you', 'thanks', 'asante', 'great', 'awesome', 'cool', 'perfect'],
    small: true,
    answer: () => ({ mood: 'happy', text: pick(['Anytime! Anything else on your mind?', 'You’re so welcome. Asante for stopping by!', 'My pleasure. Got another one for me?']), suggestions: STARTERS }),
  },
  {
    id: 'bye',
    keywords: ['bye', 'goodbye', 'see you', 'kwaheri'],
    small: true,
    answer: () => ({ mood: 'happy', text: pick(['Bye for now! I’ll keep the desk warm.', 'Kwaheri! Come back any time.']) }),
  },
  // "Ok", "alright" and the like: acknowledge and keep the conversation open.
  {
    id: 'okay',
    keywords: ['ok', 'okay', 'okey', 'okie', 'k', 'kk', 'alright', 'all right', 'sure', 'fine', 'got it', 'i see', 'noted', 'understood', 'makes sense', 'no problem'],
    small: true,
    answer: () => ({ mood: 'happy', text: pick(['Alright! What would you like to do next?', 'Okay! I’m here if you have another question.', 'Got it. Anything else I can help with?']), suggestions: STARTERS }),
  },
  {
    id: 'identity',
    keywords: ['who are you', 'about you', 'about yourself', 'kuhusu wewe', 'your name', 'are you human', 'are you real', 'are you a robot', 'are you ai', 'danielle'],
    answer: () => ({ mood: 'happy', text: `I’m ${ASSISTANT}, FutureTech Africa’s website assistant. Cheerful, quick, and honest: I’m automated, not a person. I answer from what’s on this site, and I’ll hand you to the team for anything else.`, suggestions: STARTERS }),
  },
  {
    id: 'services',
    keywords: ['what do you do', 'services', 'what do you offer', 'solutions', 'help my business', 'about futuretech', 'about the company', 'what is futuretech', 'who is futuretech'],
    answer: () => ({
      text: `FutureTech Africa builds practical technology for businesses and institutions in Uganda and Kenya:\n${allPillars.map((pillar) => `• ${pillar.name}`).join('\n')}\nWe also offer business and technology consultancy.`,
      links: [{ label: 'Our solutions', to: '/solutions' }, { label: 'Consultancy', to: '/consultancy' }],
      suggestions: ['How much is a website?', 'What products do you have?', 'Tell me about consultancy'],
    }),
  },
  {
    id: 'consultancy',
    keywords: ['consultancy', 'consulting', 'consultant', 'advisory', 'advice for my company', 'strategy'],
    answer: () => ({
      topic: 'consultancy',
      text: `Our consultancy covers:\n${consultancyAreas.map((area) => `• ${area.name}`).join('\n')}\nIt is scoped and quoted per engagement.`,
      links: [{ label: 'Consultancy', to: '/consultancy' }, { label: 'Discuss your project', to: '/contact', enquiry: { service: 'Business & technology consultancy' } }],
      suggestions: ['Do you do cybersecurity?', 'Do you offer training?'],
    }),
  },
  ...consultancyAreas.filter((area) => !['ai-automation'].includes(area.id)).map((area) => ({
    id: `area:${area.id}`,
    keywords: {
      'digital-transformation': ['digital transformation', 'digitise', 'digitalisation', 'modernise'],
      'it-strategy': ['it strategy', 'cto', 'technology advice', 'vendor selection'],
      cybersecurity: ['cybersecurity', 'cyber security', 'security', 'data protection', 'hacked', 'backup'],
      'data-analytics': ['data analytics', 'data analysis', 'analytics', 'dashboard', 'business intelligence', 'reports'],
      'cloud-infrastructure': ['cloud', 'infrastructure', 'server', 'hosting', 'migration'],
      'project-management': ['project management', 'manage our it project', 'feasibility'],
      'ict-training': ['training', 'train our staff', 'digital skills', 'workshop', 'courses'],
    }[area.id],
    answer: () => ({
      topic: 'consultancy',
      text: `${area.name}: ${area.description} It includes ${area.services.slice(0, 4).join(', ')} and more.`,
      links: [{ label: 'Consultancy', to: '/consultancy' }, { label: 'Discuss your project', to: '/contact', enquiry: { service: area.name } }],
      suggestions: ['How do I contact you?', 'What else do you do?'],
    }),
  })),
  { id: 'MyDuka',
    keywords: ['myduka', 'my duka', 'duka'], answer: () => productAnswer('MyDuka', 'MyDuka is our point-of-sale and stock system for retail businesses, currently in beta. Subscriptions are listed on the pricing page.', '/products/myduka', [{ label: 'Pricing', to: '/pricing' }]) },
  { id: 'Payro',
    keywords: ['payro', 'split bills', 'split expenses', 'shared bills'], answer: () => productAnswer('Payro', 'Payro helps friends, families and groups split shared bills. It is currently in beta.', '/products/payro') },
  { id: 'CheckinHQ',
    keywords: ['checkinhq', 'checkin hq', 'check in hq', 'bookings app'], answer: () => productAnswer('CheckinHQ', 'CheckinHQ is simple booking management for hospitality and service businesses, currently in beta.', '/products/checkinhq') },
  { id: 'PropTrack',
    keywords: ['proptrack', 'prop track', 'property management', 'tenant management', 'manage tenants', 'manage my tenants', 'rental property', 'rental units', 'landlord'], answer: () => productAnswer('PropTrack', 'PropTrack is our property and tenant management system for landlords and property managers. It is still in development: properties, units, tenants and leases work today, while rent payments and reminders are planned. Ask the team for a demo.', '/products/proptrack') },
  {
    id: 'handyman',
    keywords: ['handyman', 'handy man', 'home repairs', 'plumber', 'electrician', 'repair app'],
    answer: () => {
      const app = concepts.find((concept) => concept.name.startsWith('Handyman'));
      return { topic: 'Handyman', text: app.description, links: [{ label: app.link.label, href: app.link.href }], suggestions: ['What other products do you have?'] };
    },
  },
  {
    id: 'products',
    keywords: ['products', 'your apps', 'apps do you have', 'your software', 'beta'],
    answer: () => ({
      text: 'Our products. All are in beta except PropTrack, which is in development:\n• MyDuka: point of sale and stock\n• Payro: split shared bills\n• CheckinHQ: booking management\n• Handyman App: find help for home repairs\n• PropTrack: property and tenant management',
      links: [{ label: 'Products', to: '/products' }, { label: 'Our work', to: '/work' }],
      suggestions: ['Tell me about MyDuka', 'Tell me about Handyman'],
    }),
  },
  {
    id: 'bookease',
    keywords: ['bookease', 'book ease', 'salon booking', 'salon system', 'salon software', 'booking demo', 'barbershop system', 'spa booking', 'appointment booking'],
    answer: () => ({ topic: 'BookEase', text: 'BookEase is our concept for a booking and business platform for salons, barbershops, spas and studios. It isn’t commercially available yet, but you can try the interactive demo.', links: [{ label: 'See BookEase', to: '/work/bookease' }, { label: 'Try the demo', to: '/work/bookease/demo' }] }),
  },
  {
    id: 'voicebridge',
    keywords: ['voicebridge', 'voice bridge', 'receptionist', 'voice demo', 'ai demo', 'answer phone calls'],
    answer: () => ({ topic: 'ai', text: 'VoiceBridge AI is our receptionist demonstration. You can talk to it in your browser, in English or Kiswahili.', links: [{ label: 'Try VoiceBridge', to: '/work/voicebridge' }] }),
  },
  {
    id: 'portfolio',
    keywords: ['portfolio', 'your work', 'case studies', 'examples', 'projects you have done', 'previous work', 'sample websites'],
    answer: () => ({ text: 'On the Work page you can open our product walkthroughs, sample websites, research-based industry case studies and the AI demonstration.', links: [{ label: 'See our work', to: '/work' }] }),
  },
  {
    id: 'contact',
    keywords: ['contact', 'call me', 'complaint', 'reach you', 'get in touch', 'phone number', 'whatsapp', 'email', 'call you', 'talk to someone', 'speak to a person', 'human', 'book a call', 'discovery call', 'meeting', 'hire you', 'get started', 'wasiliana', 'namba'],
    answer: ({ market }) => contactAnswer(market),
  },
  {
    id: 'location',
    keywords: ['where are you', 'location', 'based', 'office', 'address', 'country', 'countries', 'uganda', 'kenya', 'kampala', 'nairobi', 'mko wapi'],
    answer: ({ market }) => ({ ...contactAnswer(market), topic: 'contact', text: `We serve businesses in Uganda and Kenya. Our WhatsApp lines are ${markets.ug.phone} (Uganda) and ${markets.ke.phone} (Kenya), and email is ${EMAIL}.` }),
  },
  {
    id: 'terms',
    keywords: ['payment terms', 'deposit', 'pay in installments', 'instalment', 'installment', 'billing', 'how do i pay', 'pay in parts'],
    answer: ({ context }) => {
      const key = { website: 'website', ecommerce: 'website', systems: 'software', mobile: 'software', payments: 'fintech', pos: 'pos', ai: 'automation', seo: 'seo' }[context.topic];
      const terms = billingTerms.filter((entry) => (key ? entry.id === key : ['website', 'software', 'pos', 'automation'].includes(entry.id)));
      return {
        termIds: terms.map((entry) => entry.id),
        text: `${terms.map((entry) => `• ${entry.service}: ${entry.terms}`).join('\n')}\n${billingPolicies[0]} ${billingPolicies[1]}`,
        links: [{ label: 'How billing works', to: '/pricing#billing' }],
      };
    },
  },
  {
    id: 'support',
    keywords: ['support', 'maintenance', 'maintain', 'after launch', 'care plan', 'something is broken', 'fix my website'],
    answer: ({ market }) => ({
      text: `We offer these support plans:\n${supportPlans.map((plan) => `• ${plan.name}: ${plan.billing.toLowerCase()}`).join('\n')}`,
      links: [{ label: 'Pricing', to: '/pricing' }, { label: `WhatsApp ${markets[market].name}`, href: whatsappLink(market) }],
    }),
  },
  // Things the site doesn't list or publish: say so rather than guess.
  {
    id: 'unlisted',
    keywords: ['graphic design', 'logo', 'social media management', 'cctv', 'repair computer', 'computer repair', 'networking', 'printing', 'what technologies', 'tech stack', 'programming language'],
    answer: ({ market }) => ({
      mood: 'talking',
      text: 'That isn’t something we list on the site, so I won’t promise it. Ask the team and they’ll tell you straight.',
      links: [{ label: `WhatsApp ${markets[market].name}`, href: whatsappLink(market) }, { label: 'What we do list', to: '/solutions' }],
    }),
  },
  {
    id: 'unpublished',
    keywords: ['working hours', 'opening hours', 'office hours', 'open on weekends', 'are you open', 'discount', 'refund', 'privacy', 'data safe', 'warranty', 'guarantee'],
    answer: ({ market }) => ({
      mood: 'talking',
      text: 'We haven’t published that on the site, so I won’t guess. The team can confirm it for you.',
      links: [{ label: `WhatsApp ${markets[market].name}`, href: whatsappLink(market) }, { label: 'Contact form', to: '/contact' }],
    }),
  },
  {
    id: 'timeline',
    keywords: ['how long', 'how soon', 'timeline', 'duration', 'delivery time', 'when can you'],
    answer: () => ({ text: 'Timelines depend on the scope, so the team confirms yours after hearing what you need.', links: [{ label: 'Describe your project', to: '/contact' }] }),
  },
  {
    id: 'team',
    keywords: ['team', 'who built this', 'who made this', 'founder', 'ceo', 'cto', 'who works', 'who owns', 'who runs', 'staff'],
    answer: () => ({ text: `Our team:\n${teamMembers.map((member) => `• ${member.name}, ${member.role}`).join('\n')}`, links: [{ label: 'Meet the team', to: '/team' }] }),
  },
  {
    id: 'careers',
    keywords: ['job', 'hiring', 'career', 'vacancy', 'vacancies', 'internship', 'intern', 'work for you', 'work with you', 'partnership', 'partner', 'collaborate', 'kazi'],
    answer: () => ({ text: 'We don’t list active vacancies, but we welcome partnership, collaboration and internship enquiries.', links: [{ label: 'Send an enquiry', to: '/opportunities' }] }),
  },
];

// ---- One question in, one answer out -----------------------------------------------------------

const marketIn = (words) => {
  if (score(words, ['kenya', 'nairobi', 'kes', 'kenyan', 'mpesa'])) return 'ke';
  if (score(words, ['uganda', 'kampala', 'ugx', 'ugandan'])) return 'ug';
  return null;
};

/**
 * Answers one question. `context` carries the last topic so that "how much is it?" works.
 * Returns { text, links?, suggestions?, topic? }.
 */
const find = (question, chosenMarket, topic) => {
  const words = tokens(question);
  const market = marketIn(words) || chosenMarket;
  const context = { topic };
  const offering = best(words, offerings);
  const match = best(words, topics.filter((entry) => !entry.small));
  const wantsPrice = score(words, PRICE_WORDS) > 0;
  const info = { market, members: teamMembers, priceApproved: PRICING_APPROVED };

  const reply = (entry) => {
    const answer = entry.answer({ market, context });
    return { key: entry.id, answer, info: { ...info, termIds: answer.termIds } };
  };

  if (wantsPrice) {
    const subject = offering?.item || offerings.find((entry) => entry.id === topic);
    // A named product or the consultancy answers for itself.
    if (match && !offering && ['MyDuka', 'consultancy'].includes(match.item.id)) return reply(match.item);
    // "How do I pay?" mentions money without asking for a price.
    if (match?.item.id === 'terms') return reply(match.item);
    if (subject) return { key: `price:${subject.id}`, answer: pricingAnswer(subject, market), info: { ...info, priceLines: priceLines(subject.packages, market) } };
    return {
      key: 'askPrice',
      info,
      answer: {
        text: 'What would you like a price for? For example a website, a mobile app, point of sale, payments, AI automation or SEO.',
        links: [{ label: 'See all prices', to: '/pricing' }],
        suggestions: ['How much is a website?', 'How much is a mobile app?', 'How much is point of sale?'],
      },
    };
  }
  if (match && (!offering || match.points >= offering.points)) return reply(match.item);
  if (offering) return { key: `offer:${offering.item.id}`, answer: offeringAnswer(offering.item, market), info: { ...info, pillar: offering.item.pillar } };

  const small = best(words, topics.filter((entry) => entry.small));
  if (small) return reply(small.item);

  return {
    key: 'unknown',
    info,
    answer: {
      unsure: true,
      text: pick(['Hmm, that one’s beyond me, and I’d rather not make something up. The team can help you directly.', 'You’ve stumped me! Let me get you to a human who knows.']),
      links: [
        { label: `WhatsApp ${markets[market].name}`, href: whatsappLink(market, `Hello, I have a question: ${question}`) },
        { label: 'Contact form', to: '/contact', enquiry: { market, message: question } },
      ],
      suggestions: STARTERS,
    },
  };
};

// A cheerful lead-in for the plain factual answers, never the same one twice in a row.
const LEAD_INS = ['Great question!', 'Happy to help.', 'Sure thing!', 'Ooh, I know this one.', 'Absolutely.'];
let lastLeadIn = '';

/**
 * Answers one question in the language it was asked. `topic` and `language` carry over from the
 * last turn, so "how much is it?" works and a bare "MyDuka" doesn't switch language.
 */
export const ask = (question, { market = 'ug', topic = null, language: current = 'en' } = {}) => {
  const language = detectLanguage(question, current);
  const { key, answer, info } = find(question, market, topic);
  if (language === 'sw') return { mood: 'talking', language, ...toSwahili(key, answer, info) };
  if (answer.mood || answer.unsure) return { mood: 'talking', language, ...answer };
  lastLeadIn = pick(LEAD_INS.filter((line) => line !== lastLeadIn));
  return { mood: 'talking', language, ...answer, text: `${lastLeadIn} ${answer.text}` };
};
