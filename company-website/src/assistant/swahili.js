// Danielle in Kiswahili: the words she understands and what she says back.
// Prices, numbers, names and links come from the same site content as in English.
import { markets } from '../content/markets.js';

const EMAIL = 'futuretechafrica1.0@gmail.com';
const pick = (lines) => lines[Math.floor(Math.random() * lines.length)];

export const SW_GREETING = 'Habari, mimi ni Danielle! 👋 Mimi ndiye ninayehudumia mapokezi hapa. Niulize chochote, pata kadirio la bei papo hapo, au sema “nionyeshe” nikupeleke.';
export const SW_STARTERS = ['Kadiria mradi wangu', 'Biashara yangu inahitaji nini?', 'Mnafanya kazi gani?', 'Nionyeshe bei'];

// ---- Telling which language was used ----------------------------------------------------------

const SWAHILI = new Set(('habari jambo hujambo mambo asante shukrani karibu kwaheri tafadhali bei gharama ngapi gani nini vipi wapi lini nani je mna mnatoa mnafanya mnauza mnaweza naweza nawezaje '
  + 'nataka ninataka naomba ningependa nisaidie nieleze niambie nahitaji mko wewe ninyi nanyi yangu yako yenu wetu huduma tovuti programu simu barua kampuni biashara kazi malipo ofisi timu mzaha chekesha '
  + 'sawa ndiyo hapana kuhusu pia sana kwa ya wa za la cha na ni uko hali ushauri mafunzo usalama msaada '
  // Sheng and everyday mixed speech
  + 'haya basi nimeelewa kubonga ma niaje sasa rada poa fiti mnadu mnado ganji chapaa mbogi nikubonge msee manze buda nionyeshe nipeleke fungua kadiria kadirio acha').split(' '));
const ENGLISH = new Set('the is are am what how much do does can could you your i me my a an of for to in on and with where who when why tell about have want need please hello thanks'.split(' '));

/** 'sw', 'en', or the language already in use when the words don't say. */
export const detectLanguage = (text, current = 'en') => {
  const words = String(text).toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  const swahili = words.filter((word) => SWAHILI.has(word)).length;
  const english = words.filter((word) => ENGLISH.has(word)).length;
  // Mixed speech ("website ni how much") counts as Kiswahili.
  if (swahili && swahili * 2 >= english) return 'sw';
  return english > swahili ? 'en' : current;
};

// ---- What she understands, by topic ------------------------------------------------------------

export const SW_PRICE_WORDS = ['chapaa ngapi', 'ganji ngapi', 'kiasi gani', 'pesa ngapi', 'shilingi ngapi', 'ni ngapi', 'inagharimu', 'nitalipa'];

export const SW_KEYWORDS = {
  website: ['tovuti', 'wavuti'],
  ecommerce: ['duka la mtandaoni', 'kuuza mtandaoni', 'duka mtandaoni'],
  mobile: ['ma app', 'mnadu app', 'programu ya simu', 'app ya simu', 'aplikesheni', 'programu tumishi'],
  pos: ['mfumo wa mauzo', 'mfumo wa duka', 'hesabu ya bidhaa', 'stoo'],
  payments: ['malipo ya simu', 'pesa za simu', 'kupokea malipo'],
  systems: ['mfumo wa biashara', 'mfumo wa shule', 'mfumo wa wateja', 'programu ya kompyuta', 'mifumo'],
  ai: ['akili bandia', 'otomatiki', 'roboti ya mazungumzo'],
  seo: ['kuonekana google', 'masoko', 'utafutaji'],
  hello: ['salama', 'shikamoo', 'niaje', 'rada'],
  okay: ['sawa', 'sawa sawa', 'haya', 'poa', 'nimeelewa', 'basi'],
  thanks: ['shukrani', 'asante sana', 'safi'],
  bye: ['tutaonana', 'baadaye'],
  identity: ['wewe ni nani', 'jina lako', 'wewe ni binadamu', 'wewe ni roboti', 'wewe ni mtu'],
  howAreYou: ['habari yako', 'uko aje', 'hali yako', 'unaendeleaje', 'mambo vipi'],
  joke: ['mzaha', 'kichekesho', 'nichekeshe'],
  compliment: ['wewe ni mzuri', 'unapendeza', 'nakupenda', 'wewe ni hodari'],
  complaint: ['hunisaidii', 'haufai', 'jibu baya'],
  services: ['mnadu nini', 'mnado nini', 'huduma', 'mnafanya nini', 'mnafanya kazi gani', 'mnatoa nini', 'kuhusu kampuni', 'futuretech ni nini'],
  consultancy: ['ushauri', 'washauri', 'mshauri'],
  'area:digital-transformation': ['mabadiliko ya kidijitali', 'kidijitali'],
  'area:it-strategy': ['mkakati wa teknolojia', 'mkakati wa tehama'],
  'area:cybersecurity': ['usalama wa mtandao', 'usalama', 'ulinzi wa data', 'udukuzi'],
  'area:data-analytics': ['takwimu', 'uchambuzi wa data', 'ripoti'],
  'area:cloud-infrastructure': ['wingu', 'miundombinu', 'seva'],
  'area:project-management': ['usimamizi wa mradi', 'usimamizi wa miradi'],
  'area:ict-training': ['mafunzo', 'kozi', 'warsha', 'kufundisha'],
  PropTrack: ['wapangaji', 'mpangaji', 'mwenye nyumba', 'nyumba za kupangisha'],
  handyman: ['fundi', 'mafundi', 'ukarabati'],
  products: ['bidhaa', 'programu zenu'],
  voicebridge: ['mpokeaji simu', 'mapokezi ya sauti'],
  portfolio: ['kazi zenu', 'mifano', 'miradi mliyofanya'],
  contact: ['kubonga', 'nikubonge', 'bonga na mtu', 'wasiliana', 'kuwasiliana', 'mawasiliano', 'namba ya simu', 'barua pepe', 'niongee na mtu', 'kuongea na mtu', 'nipigie', 'miadi', 'mkutano', 'kuanza mradi'],
  location: ['mko wapi', 'mnapatikana wapi', 'ofisi', 'anwani', 'nchi gani'],
  terms: ['masharti ya malipo', 'amana', 'kulipa kidogo kidogo', 'awamu', 'nitalipaje', 'nalipaje'],
  support: ['msaada baada ya', 'matengenezo', 'kurekebisha'],
  timeline: ['muda gani', 'itachukua muda', 'inachukua muda', 'lini itakuwa tayari'],
  team: ['mbogi', 'timu', 'mwanzilishi', 'wafanyakazi', 'mkurugenzi', 'mmiliki'],
  careers: ['ajira', 'nafasi za kazi', 'mafunzo kazini', 'ushirikiano', 'kufanya kazi nanyi'],
};

// ---- What she says -----------------------------------------------------------------------------

const OFFERING_NAMES = {
  website: 'tovuti', ecommerce: 'duka la mtandaoni', mobile: 'programu ya simu', pos: 'mfumo wa mauzo (POS)',
  payments: 'uunganishaji wa malipo', systems: 'mifumo ya biashara', ai: 'akili bandia na otomatiki', seo: 'SEO',
};

const PILLARS = {
  'fintech-payments': ['Teknolojia ya fedha na malipo', 'Mifumo ya mauzo, uunganishaji wa malipo, upatanisho na ripoti za wafanyabiashara.'],
  'business-systems': ['Mifumo ya biashara', 'Mifumo ya wateja, bidhaa, uhifadhi, oda na kumbukumbu, iliyojengwa kulingana na tatizo lako.'],
  'ai-automation': ['Akili bandia na otomatiki', 'Tunaondoa kazi zinazojirudia, na kumpa mtu jukumu pale inapohitajika.'],
  'software-engineering': ['Uhandisi wa programu', 'Tovuti, programu za wavuti na simu, API na uunganishaji, pamoja na matengenezo.'],
  growth: ['Ukuaji na kuonekana', 'Tunasaidia wateja wakupate. Hatuahidi nafasi fulani kwenye utafutaji.'],
};

const AREAS = {
  'digital-transformation': 'mabadiliko ya kidijitali', 'ai-automation': 'akili bandia na otomatiki', 'it-strategy': 'mkakati wa TEHAMA',
  cybersecurity: 'usalama wa mtandao na ulinzi wa data', 'data-analytics': 'uchambuzi wa data na taarifa za biashara',
  'cloud-infrastructure': 'wingu na miundombinu', 'project-management': 'usimamizi wa miradi ya TEHAMA', 'ict-training': 'mafunzo ya TEHAMA',
};

const TERMS = {
  website: 'Tovuti: amana 50%, 30% ukiidhinisha muundo, 20% kabla ya kuzinduliwa.',
  software: 'Programu maalum: amana 40%, 30% hatua zinapokamilika, 20% wakati wa majaribio, 10% wakati wa kukabidhi.',
  fintech: 'Uunganishaji wa fedha: amana 50%, salio kulingana na hatua zilizokubaliwa.',
  pos: 'Mfumo wa mauzo: ada ya kuanzisha pamoja na usajili wa mwezi au mwaka.',
  automation: 'Otomatiki: ada ya utekelezaji, na matengenezo ya kila mwezi ukitaka.',
  seo: 'SEO: ada ya kila mwezi, vyema kwa miezi mitatu ya mwanzo.',
};

const LABELS = {
  'See all prices': 'Bei zote', 'Ask for a quote': 'Omba nukuu', 'Discuss your project': 'Jadili mradi wako',
  'Email us': 'Tutumie barua pepe', 'Contact form': 'Fomu ya mawasiliano', Consultancy: 'Ushauri', 'Our solutions': 'Suluhisho zetu',
  Pricing: 'Bei', 'How billing works': 'Jinsi ya kulipa', Products: 'Bidhaa', 'Our work': 'Kazi zetu', 'See our work': 'Angalia kazi zetu',
  'Try VoiceBridge': 'Jaribu VoiceBridge', 'Meet the team': 'Kutana na timu', 'Send an enquiry': 'Tuma ombi',
  'Describe your project': 'Eleza mradi wako', 'Try the beta': 'Jaribu toleo la beta', 'What we do list': 'Tunachofanya', 'See BookEase': 'Angalia BookEase', 'Try the demo': 'Jaribu onyesho',
};

const label = (text) => LABELS[text] || text.replace(/^About /, 'Kuhusu ');

const SAY = {
  hello: () => pick(['Habari! Nikusaidie nini leo?', 'Karibu sana! Unafanyia kazi nini?']),
  okay: () => pick(['Sawa! Ungependa nini sasa?', 'Haya! Niko hapa ukiwa na swali lingine.']),
  thanks: () => pick(['Karibu sana! Kuna kingine?', 'Asante kwako pia kwa kutembelea!']),
  bye: () => pick(['Kwaheri! Nitaendelea kulinda dawati.', 'Kwaheri, karibu tena wakati wowote.']),
  identity: () => 'Mimi ni Danielle, msaidizi wa tovuti ya FutureTech Africa. Ni mchangamfu, mwepesi na mkweli: mimi ni programu, si mtu. Najibu kutokana na yaliyo kwenye tovuti hii, na kwa mengine nitakuunganisha na timu.',
  howAreYou: () => pick(['Niko poa kabisa, asante! Sihitaji kahawa, kwa hivyo ofisi inaokoa pesa. Nikusaidie vipi?', 'Salama kabisa na macho wazi. Karibu, unahitaji nini?']),
  joke: () => pick(['Kompyuta ilienda kwa daktari. Kwa nini? Ilikuwa na virusi! 😄', 'Niliiambia seva mzaha. Haikujibu: muda uliisha.']),
  compliment: () => 'Aisee, umenifanya nione haya! Sasa, tukusaidie kujenga nini?',
  complaint: () => 'Samahani sana, bado najifunza mipaka yangu. Mtu kwenye timu yetu anaweza kukusaidia vizuri zaidi.',
  services: () => `FutureTech Africa inajenga teknolojia inayofanya kazi kwa biashara na taasisi nchini Uganda na Kenya:\n${Object.values(PILLARS).map(([name]) => `• ${name}`).join('\n')}\nPia tunatoa ushauri wa biashara na teknolojia.`,
  consultancy: () => `Ushauri wetu unahusu:\n${Object.values(AREAS).map((name) => `• ${name}`).join('\n')}\nGharama inatolewa kulingana na kila kazi.`,
  MyDuka: () => 'MyDuka ni mfumo wetu wa mauzo na bidhaa kwa maduka. Kwa sasa uko katika toleo la beta. Ada za usajili ziko kwenye ukurasa wa bei.',
  Payro: () => 'Payro inasaidia marafiki, familia na vikundi kugawana bili. Iko katika toleo la beta.',
  CheckinHQ: () => 'CheckinHQ ni mfumo rahisi wa kusimamia uhifadhi kwa hoteli na biashara za huduma. Uko katika toleo la beta.',
  PropTrack: () => 'PropTrack ni mfumo wetu wa kusimamia nyumba za kupangisha na wapangaji. Bado unajengwa: majengo, nyumba, wapangaji na mikataba vinafanya kazi sasa, na malipo ya kodi na vikumbusho vimepangwa. Omba onyesho kutoka kwa timu.',
  handyman: () => 'Handyman App inasaidia watu kupata na kuhifadhi mafundi wa ukarabati na matengenezo ya nyumbani. Toleo la beta liko wazi kwa watumiaji wa mwanzo.',
  products: () => 'Bidhaa zetu. Zote ziko katika toleo la beta isipokuwa PropTrack, ambayo bado inajengwa:\n• MyDuka: mauzo na bidhaa dukani\n• Payro: kugawana bili\n• CheckinHQ: usimamizi wa uhifadhi\n• Handyman App: kupata mafundi\n• PropTrack: usimamizi wa nyumba na wapangaji',
  bookease: () => 'BookEase ni wazo letu la mfumo wa miadi na biashara kwa saluni, vinyozi, spa na studio. Bado haijaanza kuuzwa, lakini unaweza kujaribu onyesho.',
  voicebridge: () => 'VoiceBridge AI ni onyesho la mhudumu wetu wa mapokezi. Unaweza kuzungumza naye kwenye kivinjari, kwa Kiingereza au Kiswahili.',
  portfolio: () => 'Kwenye ukurasa wa Work unaweza kuona bidhaa zetu, tovuti za mfano, tafiti za sekta na onyesho la akili bandia.',
  contact: ({ market }) => `Unaweza kututumia WhatsApp timu ya ${markets[market].name} kwa ${markets[market].phone}, au barua pepe ${EMAIL}.`,
  location: () => `Tunahudumia biashara nchini Uganda na Kenya. Namba zetu za WhatsApp ni ${markets.ug.phone} (Uganda) na ${markets.ke.phone} (Kenya), na barua pepe ni ${EMAIL}.`,
  terms: ({ termIds }) => `${termIds.map((id) => `• ${TERMS[id]}`).join('\n')}\nNukuu ni halali kwa siku 14. Kazi inaanza baada ya amana kupokelewa.`,
  support: () => 'Tuna mipango mitatu ya msaada:\n• Care Basic: kila mwezi au mwaka\n• Care Plus: kila mwezi\n• Managed Service: mkataba maalum wa kila mwezi',
  unlisted: () => 'Hilo halijaorodheshwa kwenye tovuti, kwa hivyo sitakuahidi. Uliza timu na watakuambia ukweli.',
  unpublished: () => 'Hatujalichapisha hilo kwenye tovuti, kwa hivyo sitabahatisha. Timu inaweza kukuthibitishia.',
  timeline: () => 'Muda unategemea ukubwa wa kazi, kwa hivyo timu itakuthibitishia baada ya kusikia unachohitaji.',
  team: ({ members }) => {
    const roles = { 'CEO & Founder': 'Mkurugenzi Mkuu na Mwanzilishi', CTO: 'Mkuu wa Teknolojia', 'Head of Design': 'Mkuu wa Usanifu', 'Lead Developer': 'Msanidi Programu Mkuu' };
    return `Timu yetu:\n${members.map((member) => `• ${member.name}, ${roles[member.role] || member.role}`).join('\n')}`;
  },
  careers: () => 'Hatuorodheshi nafasi za kazi kwa sasa, lakini tunakaribisha maombi ya ushirikiano na mafunzo kazini.',
  askPrice: () => 'Unataka bei ya nini? Kwa mfano tovuti, programu ya simu, mfumo wa mauzo, malipo, otomatiki au SEO.',
  unknown: () => pick(['Hmm, hilo limenishinda, na sipendi kubahatisha. Timu yetu inaweza kukusaidia moja kwa moja.', 'Umeniweza! Ngoja nikuunganishe na mtu anayejua.']),
};

const SUGGESTIONS = {
  price: ['Masharti ya malipo ni yapi?', 'Nawezaje kuwasiliana nanyi?'],
  offering: ['Ni bei gani?', 'Nawezaje kuwasiliana nanyi?'],
  askPrice: ['Tovuti ni bei gani?', 'Programu ya simu ni bei gani?', 'Mfumo wa mauzo ni bei gani?'],
  contact: ['Mko wapi?', 'Mnafanya kazi gani?'],
};

const LEAD_INS = ['Swali zuri!', 'Bila shaka.', 'Sawa kabisa!', 'Hilo nalijua.'];
let lastLeadIn = '';

/**
 * Turns an answer into Kiswahili. `key` names what was answered; `info` carries the values
 * (market, price lines, team) the English answer was built from.
 */
export const toSwahili = (key, answer, info) => {
  let text;
  let suggestions = answer.suggestions && SW_STARTERS;
  if (key.startsWith('price:')) {
    const id = key.slice(6);
    text = `Bei za ${OFFERING_NAMES[id]} nchini ${markets[info.market].name}:\n${info.priceLines.replaceAll('per month', 'kwa mwezi').replaceAll('From ', 'Kuanzia ')}\n${info.priceApproved ? 'Hizi ni bei elekezi; nukuu ya maandishi itathibitisha.' : 'Hizi ni bei zinazopendekezwa, si nukuu za mwisho.'}`;
    suggestions = SUGGESTIONS.price;
  } else if (key.startsWith('offer:')) {
    const id = key.slice(6);
    text = `Ndiyo, tunafanya ${OFFERING_NAMES[id]}. ${PILLARS[info.pillar][1]}`;
    suggestions = SUGGESTIONS.offering;
  } else if (key.startsWith('area:')) {
    text = `Ndiyo, tunatoa ushauri wa ${AREAS[key.slice(5)]}. Gharama inatolewa baada ya kuelewa mahitaji yako.`;
  } else {
    text = SAY[key](info);
    if (SUGGESTIONS[key]) suggestions = SUGGESTIONS[key];
  }

  const links = answer.links?.map((link) => ({ ...link, label: label(link.label) }));
  const next = { ...answer, text, links, suggestions };
  if (answer.mood || answer.unsure || key === 'askPrice') return next;
  lastLeadIn = pick(LEAD_INS.filter((line) => line !== lastLeadIn));
  return { ...next, text: `${lastLeadIn} ${text}` };
};
