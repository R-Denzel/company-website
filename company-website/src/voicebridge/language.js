// Languages for the VoiceBridge demo: English and Kiswahili.
//
// Callers are understood in both languages whichever is chosen, because people in East Africa
// mix them freely. The chosen language decides how the receptionist speaks. Records stay in
// English for the business's staff, so record values (dates, room types) are translated only
// when they are read back to the caller.
import { ASSISTANT_NAME, callbackFlow, commonKnowledge, inSentence, urgentCallbackFlow } from './scenarios.js';

export const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'sw', label: 'Kiswahili' },
];

const firstName = (name = '') => name.split(' ')[0];

// ---- Swahili words the receptionist understands, in either language ----------------------

const SW_KEYWORDS = {
  identity: ['wewe ni roboti', 'wewe ni binadamu', 'wewe ni mtu', 'wewe ni nani', 'ni mashine', 'wewe ni akili bandia', 'naongea na nani', 'nazungumza na nani', 'wewe ni kompyuta'],
  callback: {
    topic: [],
  },
  clinic: {
    knowledge: {
      hours: ['mnafungua', 'kufungua', 'mnafunga', 'kufunga', 'saa ngapi', 'saa za kazi', 'saa za kufungua', 'jumamosi', 'jumapili', 'wikendi', 'sikukuu', 'mko wazi'],
      services: ['huduma', 'mnafanya nini', 'mnatibu', 'chanjo', 'wajawazito', 'maabara', 'duka la dawa', 'madaktari', 'watoto', 'mtaalamu', 'wataalamu'],
      payment: ['bima', 'kulipa', 'malipo', 'pesa', 'mpesa', 'm-pesa', 'pesa za simu', 'taslimu', 'gharama', 'bei', 'ada', 'kiasi gani', 'nitalipa'],
      location: ['wapi', 'mko wapi', 'mahali', 'anwani', 'maelekezo', 'maegesho', 'kuegesha', 'nifike'],
      walkin: ['bila miadi', 'foleni', 'kusubiri', 'kungoja', 'nikija tu'],
      results: ['majibu', 'matokeo', 'majibu ya vipimo', 'matokeo ya vipimo', 'ripoti yangu', 'rekodi zangu'],
    },
    guards: {
      urgent: ['maumivu ya kifua', 'kifua kinauma', 'siwezi kupumua', 'hawezi kupumua', 'shida ya kupumua', 'anashindwa kupumua', 'kupumua kwa shida', 'amezimia', 'kuzimia', 'amepoteza fahamu', 'hajitambui', 'degedege', 'kifafa', 'kiharusi', 'mshtuko wa moyo', 'damu nyingi', 'kuvuja damu', 'anavuja damu', 'navuja damu', 'maumivu makali', 'dharura', 'ajali', 'sumu', 'kujiua', 'kujidhuru', 'anasakamwa', 'homa kali sana'],
      advice: ['nitumie dawa gani', 'nimeze dawa gani', 'dawa gani', 'ni ugonjwa gani', 'nina ugonjwa gani', 'ni hatari', 'niwe na wasiwasi', 'ni kawaida', 'niandikie dawa', 'vidonge vingapi', 'dozi', 'nifanye nini'],
    },
    triggers: {
      booking: ['miadi', 'kuweka miadi', 'kumwona daktari', 'kuona daktari', 'nimwone daktari', 'kumwona muuguzi', 'kuja kliniki', 'uchunguzi'],
    },
    options: {
      visitType: {
        'Child vaccination or health check': ['chanjo', 'mtoto', 'mtoto wangu', 'watoto', 'mwanangu', 'binti yangu', 'kijana wangu'],
        'Antenatal check-up': ['mjamzito', 'wajawazito', 'ujauzito', 'kliniki ya wajawazito'],
        'Laboratory test': ['maabara', 'kipimo', 'vipimo', 'kupima damu', 'kupimwa'],
        'Follow-up visit': ['ufuatiliaji', 'kurudi', 'marudio'],
        'General consultation': ['kawaida', 'jumla', 'daktari', 'mgonjwa', 'najisikia vibaya', 'sijisikii vizuri', 'homa', 'kikohozi', 'kichwa', 'mafua', 'uchunguzi', 'ushauri'],
      },
    },
  },
  hotel: {
    knowledge: {
      rooms: ['vyumba', 'aina za vyumba', 'chumba cha familia', 'vitanda', 'kinachotazama ziwa'],
      rates: ['bei', 'gharama', 'kiasi gani', 'kwa usiku', 'punguzo', 'ghali', 'rahisi'],
      times: ['kuingia ni saa ngapi', 'kuondoka ni saa ngapi', 'saa za kuingia', 'saa za kuondoka', 'kuondoka mapema', 'kuchelewa kuondoka', 'kuingia mapema'],
      airport: ['uwanja wa ndege', 'usafiri', 'kuchukuliwa', 'kunichukua', 'teksi'],
      dining: ['mgahawa', 'chakula', 'kifungua kinywa', 'chakula cha jioni', 'chakula cha mchana', 'kula', 'baa', 'mboga'],
      facilities: ['bwawa', 'kuogelea', 'mazoezi', 'intaneti', 'maegesho', 'kufua', 'ukumbi', 'mikutano', 'harusi'],
      policies: ['mnyama', 'wanyama', 'mbwa', 'kughairi', 'kurudishiwa pesa', 'mtoto', 'watoto', 'sigara', 'kuvuta', 'amana'],
      location: ['wapi', 'mko wapi', 'mahali', 'anwani', 'maelekezo'],
    },
    guards: {},
    triggers: {
      reservation: ['nahitaji chumba', 'nataka chumba', 'chumba kwa', 'kuhifadhi', 'kuweka nafasi', 'nafasi ya chumba', 'mna nafasi', 'kukaa kwenu', 'kulala kwenu'],
    },
    options: {
      roomType: {
        'Family suite': ['familia', 'chumba cha familia'],
        'Deluxe lake-view room': ['hadhi', 'ziwa', 'kinachotazama ziwa'],
        'Standard room': ['kawaida', 'bustani', 'cha bei nafuu'],
        'No preference': ['chochote', 'yoyote', 'sijali', 'sina uhakika', 'pendekeza'],
      },
    },
  },
  business: {
    knowledge: {
      services: ['huduma', 'mnafanya nini', 'mnasaidia nini', 'mnashughulikia nini'],
      tax: ['kodi', 'ritani', 'uhasibu', 'hesabu', 'vitabu vya hesabu'],
      registration: ['kusajili', 'usajili', 'sajili', 'kampuni mpya', 'kuanzisha biashara', 'jina la biashara'],
      payroll: ['mishahara', 'mshahara', 'wafanyakazi', 'rasilimali watu', 'mikataba'],
      pricing: ['bei', 'gharama', 'kiasi gani', 'ada', 'mnatoza', 'malipo', 'kifurushi'],
      hours: ['mnafungua', 'mnafunga', 'saa za kazi', 'saa ngapi', 'jumamosi', 'wikendi'],
      location: ['wapi', 'mko wapi', 'ofisi', 'mahali', 'mtandaoni'],
    },
    guards: {},
    triggers: {
      consultation: ['mashauriano', 'kupanga mashauriano', 'mkutano', 'kukutana', 'miadi', 'nukuu', 'kuanza', 'kujiunga', 'navutiwa'],
    },
    options: {
      service: {
        'Bookkeeping and tax': ['uhasibu', 'kodi', 'hesabu', 'ritani'],
        'Company registration': ['usajili', 'kusajili', 'kampuni', 'kuanzisha'],
        'Payroll and HR': ['mishahara', 'mshahara', 'wafanyakazi', 'rasilimali watu'],
        'Business advisory': ['ushauri', 'mkakati', 'ukuaji', 'mpango wa biashara', 'ufadhili', 'mtaji'],
        'Not sure yet': ['sina uhakika', 'sijui', 'zote', 'kadhaa'],
      },
    },
    skipWords: {
      company: ['bado', 'sina biashara', 'haijasajiliwa', 'bado sijasajili'],
    },
  },
};

// ---- Reading English record values back in Kiswahili ---------------------------------------

const SW_WEEKDAYS = { Monday: 'Jumatatu', Tuesday: 'Jumanne', Wednesday: 'Jumatano', Thursday: 'Alhamisi', Friday: 'Ijumaa', Saturday: 'Jumamosi', Sunday: 'Jumapili' };
const SW_MONTHS = {
  January: 'Januari', February: 'Februari', March: 'Machi', April: 'Aprili', May: 'Mei', June: 'Juni',
  July: 'Julai', August: 'Agosti', September: 'Septemba', October: 'Oktoba', November: 'Novemba', December: 'Desemba',
};
const SW_VALUES = {
  Morning: 'asubuhi',
  Afternoon: 'mchana',
  Evening: 'jioni',
  'Any time': 'wakati wowote',
  'Not provided': 'haijatolewa',
  'Child vaccination or health check': 'chanjo au uchunguzi wa afya ya mtoto',
  'Antenatal check-up': 'kliniki ya wajawazito',
  'Laboratory test': 'kipimo cha maabara',
  'Follow-up visit': 'ziara ya ufuatiliaji',
  'General consultation': 'kumwona daktari kwa uchunguzi wa jumla',
  'Family suite': 'chumba cha familia',
  'Deluxe lake-view room': 'chumba cha hadhi kinachotazama ziwa',
  'Standard room': 'chumba cha kawaida',
  'No preference': 'chumba chochote',
  'Bookkeeping and tax': 'uhasibu na kodi',
  'Company registration': 'usajili wa kampuni',
  'Payroll and HR': 'mishahara na rasilimali watu',
  'Business advisory': 'ushauri wa biashara',
  'Not sure yet': 'huduma ambayo bado hujaamua',
};

/** A record value as the receptionist should say it. */
export const spoken = (value, language = 'en') => {
  if (typeof value !== 'string') return value;
  if (language !== 'sw') return value;
  if (SW_VALUES[value]) return SW_VALUES[value];
  return value
    .replace(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) (\d{1,2}) ([A-Z][a-z]+)/g, (match, day, date, month) => `${SW_WEEKDAYS[day]} tarehe ${date} ${SW_MONTHS[month] || month}`)
    .replace(/\((\d+) nights?\)/g, '(usiku $1)')
    .replace(/^(\d+) guests?$/, (match, count) => (count === '1' ? 'mgeni 1' : `wageni ${count}`))
    .replace(/^your question, /, 'swali lako, ')
    // Swahili time counts from 7 am: 10 am is "saa nne asubuhi".
    .replace(/^(\d{1,2})(:30)? (am|pm)$/, (match, hour, half, period) => {
      const western = Number(hour) % 12 + (period === 'pm' ? 12 : 0);
      const counted = ((Number(hour) + 5) % 12) + 1;
      const part = western < 12 ? 'asubuhi' : western < 16 ? 'mchana' : western < 19 ? 'jioni' : 'usiku';
      return `saa ${counted}${half ? ' na nusu' : ''} ${part}`;
    });
};

const sv = (value) => spoken(value, 'sw');
const given = (value) => value && value !== 'Not provided';

// ---- What the receptionist says in Kiswahili ------------------------------------------------

const SW_TEXT = {
  identity: (scenario) => `Mimi ni ${ASSISTANT_NAME}, mhudumu wa mapokezi wa kidijitali anayetumia akili bandia. Ninaweza kujibu maswali ya kawaida kuhusu ${scenario.business.name} na kuchukua taarifa zako, na nitakuunganisha na mfanyakazi wakati wowote ungependa kuongea na mtu.`,

  clinic: {
    team: 'wahudumu wa mapokezi',
    greeting: `Habari, na asante kwa kupiga simu Kijani Family Clinic. Mimi ni ${ASSISTANT_NAME}, mhudumu wa mapokezi wa kidijitali wa kliniki. Ninaweza kukusaidia kuhusu saa za kufungua, huduma zetu au kuomba miadi. Nikusaidie vipi leo?`,
    tryAsking: ['Mnafungua saa ngapi Jumamosi?', 'Ningependa kuweka miadi kesho asubuhi', 'Mnakubali bima?', 'Naweza kupata majibu yangu ya vipimo?'],
    closedDayMessage: 'Tunafunga siku za Jumapili.',
    knowledge: {
      hours: 'Tunafungua Jumatatu hadi Ijumaa kuanzia saa mbili asubuhi hadi saa mbili usiku, na Jumamosi kuanzia saa tatu asubuhi hadi saa nane mchana. Tunafunga Jumapili na sikukuu za umma.',
      services: 'Tunatoa huduma za kumwona daktari, afya na chanjo za watoto, kliniki ya wajawazito, vipimo vya maabara na duka la dawa ndani ya kliniki.',
      payment: 'Tunapokea pesa taslimu, pesa za simu na kadi, na tunafanya kazi na kampuni kadhaa za bima. Wahudumu wa mapokezi watathibitisha bima yako na ada kabla ya ziara yako.',
      location: 'Tuko ghorofa ya chini ya Kijani Centre mjini Kampala, na kuna maegesho ya bure kwa wagonjwa hapo nje.',
      walkin: 'Wagonjwa wasio na miadi wanakaribishwa wakati wa saa za kazi, lakini wenye miadi huhudumiwa kwanza. Kuomba miadi kwa kawaida kunamaanisha kusubiri kwa muda mfupi.',
      results: 'Kwa ajili ya faragha yako, siwezi kutoa majibu ya vipimo kwa simu. Mhudumu wa afya atawasiliana nawe yakiwa tayari, au naweza kuomba timu ikupigie simu.',
    },
    guards: {
      urgent: 'Pole sana kwa hali hii. Siwezi kutathmini dalili, kwa hivyo tafadhali usisubiri kwenye simu hii. Ikiwa ni dharura, piga namba ya dharura ya eneo lako au nenda kwenye kitengo cha dharura kilicho karibu sasa hivi. Ninaweka hili kama jambo la dharura kwa wahudumu wetu wa afya.',
      advice: 'Siwezi kutoa ushauri wa kitabibu wala kutambua ugonjwa, lakini mmoja wa madaktari wetu anaweza. Ninaweza kukuombea miadi, au kumwomba muuguzi akupigie simu.',
    },
    flows: {
      booking: {
        spokenLabel: 'ombi la miadi',
        asks: {
          visitType: 'Bila shaka. Ni ziara ya aina gani? Kwa mfano, kumwona daktari, chanjo ya mtoto, kliniki ya wajawazito au kipimo cha maabara.',
          preferredDate: 'Siku gani ingekufaa zaidi?',
          preferredTime: 'Unapendelea asubuhi, mchana au saa fulani?',
          name: 'Naomba jina kamili la mgonjwa?',
          phone: 'Na namba bora ya simu ya kukupata?',
          email: 'Ungependa uthibitisho kwa barua pepe? Kama ndiyo, anwani yako ni ipi? Au sema ruka tu.',
        },
        confirm: (v) => `Niangalie kama nimeelewa sawa: ${sv(v.visitType)} kwa ${v.name}, ${sv(v.preferredDate)}${given(v.preferredTime) ? `, ${sv(v.preferredTime)}` : ''}, na tutakupigia kwenye ${v.phone}. Je, ni sahihi?`,
        done: (v) => `Asante, ${firstName(v.name)}. Nimepeleka ombi lako la miadi kwa wahudumu wa mapokezi. Watakupigia simu kuthibitisha muda, kwa hivyo miadi haijawekwa hadi utakaposikia kutoka kwao.`,
      },
    },
  },

  hotel: {
    team: 'timu yetu ya uhifadhi',
    greeting: `Habari, na asante kwa kupiga simu Lakeshore Bay Hotel. Mimi ni ${ASSISTANT_NAME}, mhudumu wa mapokezi wa kidijitali wa hoteli. Ninaweza kukueleza kuhusu vyumba na huduma zetu, au kupokea ombi la kuhifadhi chumba. Nikusaidie vipi?`,
    tryAsking: ['Mna vyumba vya aina gani?', 'Nahitaji chumba kuanzia Ijumaa hadi Jumapili kwa watu wawili', 'Mnatoa usafiri wa uwanja wa ndege?', 'Kuondoka ni saa ngapi?'],
    knowledge: {
      rooms: 'Tuna aina tatu za vyumba: vyumba vya kawaida vinavyotazama bustani, vyumba vya hadhi vinavyotazama ziwa, na vyumba vya familia vya hadi watu wanne. Kila chumba kina Wi-Fi, kiyoyozi na kifungua kinywa.',
      rates: 'Bei inategemea tarehe zako na aina ya chumba, kwa hivyo timu yetu ya uhifadhi itathibitisha bei kamili kwa nukuu, kwa kawaida ndani ya saa chache.',
      times: 'Kuingia ni kuanzia saa nane mchana na kuondoka ni kabla ya saa tano asubuhi. Kuingia mapema au kuondoka kwa kuchelewa kunawezekana ukiomba, kulingana na nafasi.',
      airport: 'Tuko kama dakika kumi na tano kutoka Uwanja wa Ndege wa Kimataifa wa Entebbe, na tunaweza kupanga usafiri wa kukuchukua uwanjani. Taja tu unapohifadhi.',
      dining: 'Kifungua kinywa kimejumuishwa kwa kila chumba. Mgahawa wetu kando ya ziwa una chakula cha mchana na cha jioni kila siku, pamoja na vyakula vya mboga na halal.',
      facilities: 'Wageni wanaweza kutumia bwawa la kuogelea, chumba cha mazoezi, Wi-Fi ya bure na maegesho salama. Pia kuna huduma ya kufua nguo, na ukumbi wa mikutano wa hadi watu arobaini.',
      policies: 'Watoto wanakaribishwa sana, na walio chini ya miaka sita hulala bure katika chumba cha wazazi wao. Wanyama hawaruhusiwi na hakuna uvutaji sigara vyumbani. Masharti ya kughairi na amana hutegemea bei na huthibitishwa unapohifadhi.',
      location: 'Tuko ufukweni mwa ziwa huko Entebbe, kama dakika kumi na tano kutoka uwanja wa ndege na dakika arobaini na tano kutoka katikati ya Kampala, kulingana na msongamano wa magari.',
    },
    guards: {},
    flows: {
      reservation: {
        spokenLabel: 'ombi la kuhifadhi chumba',
        asks: {
          checkIn: 'Vizuri. Ungependa kuingia tarehe gani?',
          checkOut: 'Na utaondoka lini? Unaweza pia kuniambia idadi ya usiku.',
          guests: 'Wageni wangapi watakaa?',
          roomType: 'Ungependa chumba kipi: chumba cha kawaida, chumba cha hadhi kinachotazama ziwa, au chumba cha familia?',
          name: 'Naomba jina la kuhifadhia?',
          phone: 'Na namba ya simu tunayoweza kukupata?',
          email: 'Tukutumie nukuu kwa barua pepe ipi? Au sema ruka na tutakupigia simu.',
        },
        confirm: (v) => `Nithibitishe: ${sv(v.roomType)} kwa ${sv(v.guests)}, kuingia ${sv(v.checkIn)} na kuondoka ${sv(v.checkOut)}, kwa jina la ${v.name}, simu ${v.phone}. Je, ni sawa?`,
        done: (v) => `Asante, ${firstName(v.name)}. Nimetuma ombi lako kwa timu yetu ya uhifadhi. Watakujibu kuhusu nafasi na bei, kwa hivyo chumba bado hakijahifadhiwa.`,
      },
    },
  },

  business: {
    team: 'timu yetu ya wateja',
    greeting: `Habari, asante kwa kupiga simu Northgate Business Services. Mimi ni ${ASSISTANT_NAME}, mhudumu wa mapokezi wa kidijitali. Ninaweza kueleza huduma zetu, kujibu maswali ya kawaida au kupanga mashauriano ya bure. Nikusaidie nini?`,
    tryAsking: ['Mnatoa huduma gani?', 'Mnatoza kiasi gani kwa uhasibu?', 'Mnaweza kunisaidia kusajili kampuni?', 'Ningependa kupanga mashauriano Jumanne ijayo'],
    closedDayMessage: 'Mashauriano hufanyika Jumatatu hadi Ijumaa.',
    knowledge: {
      services: 'Tunasaidia biashara ndogo na zinazokua kwa uhasibu na kuwasilisha kodi, usajili wa kampuni, mishahara na rasilimali watu, na ushauri wa biashara.',
      tax: 'Timu yetu huweka hesabu zako sawa, na kuandaa na kuwasilisha ritani zako za kila mwezi na za mwaka, ikiwemo VAT na PAYE. Mshauri anaweza kuangalia hasa kile biashara yako inahitaji.',
      registration: 'Tunashughulikia usajili wa jina la biashara na wa kampuni kuanzia mwanzo hadi mwisho. Tunakutumia orodha ya nyaraka zinazohitajika, na muda unategemea msajili.',
      payroll: 'Tunaendesha mishahara ya kila mwezi, hati za mishahara na makato ya kisheria, na tunasaidia kazi za rasilimali watu kama mikataba ya ajira na kumbukumbu za wafanyakazi.',
      pricing: 'Bei inategemea ukubwa wa biashara yako na huduma unazohitaji, kwa hivyo tunatoa nukuu baada ya mashauriano ya bure ya dakika thelathini.',
      hours: 'Ofisi yetu inafunguliwa Jumatatu hadi Ijumaa, kuanzia saa mbili na nusu asubuhi hadi saa kumi na moja na nusu jioni. Mashauriano yanaweza kuwa ana kwa ana au mtandaoni.',
      location: 'Ofisi yetu iko Westlands, Nairobi, na tunafanya kazi na wateja kote Kenya mtandaoni.',
    },
    guards: {},
    flows: {
      consultation: {
        spokenLabel: 'ombi la mashauriano',
        asks: {
          service: 'Nitafurahi kupanga hilo. Unavutiwa na huduma ipi: uhasibu na kodi, usajili wa kampuni, mishahara na rasilimali watu, au ushauri wa biashara?',
          company: 'Biashara yako inaitwaje? Kama bado hujaisajili, sema tu bado.',
          preferredDate: 'Siku gani ingekufaa kwa mashauriano?',
          preferredTime: 'Asubuhi au mchana?',
          name: 'Naomba jina lako kamili?',
          phone: 'Na namba bora ya simu yako?',
          email: 'Tukutumie maelezo ya mkutano kwa barua pepe ipi? Au sema ruka.',
        },
        confirm: (v) => `Kwa hivyo ni mashauriano ya bure kuhusu ${sv(v.service)}${given(v.company) ? ` kwa ${v.company}` : ''}, ${sv(v.preferredDate)}${given(v.preferredTime) ? `, ${sv(v.preferredTime)}` : ''}, kwa ${v.name}, simu ${v.phone}. Nipeleke ombi hili?`,
        done: (v) => `Asante, ${firstName(v.name)}. Nimepeleka ombi lako la mashauriano kwa timu yetu ya wateja. Mshauri atakupigia simu kuthibitisha muda.`,
      },
    },
  },

  callback: {
    spokenLabel: 'ombi la kupigiwa simu',
    asks: {
      name: 'Bila shaka. Naomba jina lako?',
      phone: 'Na namba tunayopaswa kukupigia?',
      topic: 'Kwa ufupi, ungependa timu ikupigie kuhusu nini?',
    },
    confirm: (v, scenario) => `Kwa hivyo nitaomba ${scenario.business.team} kumpigia ${v.name} kwenye ${v.phone} kuhusu ${sv(v.topic).replace(/^./, (letter) => letter.toLowerCase()).replace(/[.!]+$/, '')}. Je, ni sawa?`,
    done: (v, scenario) => `Asante, ${firstName(v.name)}. Nimeomba ${scenario.business.team} kukupigia simu.`,
  },

  urgentCallback: {
    spokenLabel: 'ombi la dharura la kupigiwa simu',
    asks: {
      name: 'Naomba jina lako, ili muuguzi akupigie mara moja?',
      phone: 'Na namba yako ya simu?',
    },
    confirm: (v) => `Muuguzi atampigia ${v.name} kwenye ${v.phone} kwa haraka. Je, namba hiyo ni sahihi?`,
    done: () => 'Asante. Nimeweka hili kama dharura kwa timu yetu ya afya. Hali ikizidi kuwa mbaya ukisubiri, tafadhali piga simu ya huduma za dharura mara moja.',
  },
};

// ---- Putting a scenario together for one language --------------------------------------------

const withWords = (list = [], extra = []) => [...list, ...extra];

const localizeFlow = (flow, { triggers, options = {}, skipWords = {}, text, language }) => {
  const swap = language === 'sw' && text;
  return {
    ...flow,
    triggers: flow.triggers && withWords(flow.triggers, triggers),
    spokenLabel: swap ? text.spokenLabel : flow.label,
    slots: flow.slots.map((slot) => ({
      ...slot,
      ask: swap && text.asks[slot.key] ? text.asks[slot.key] : slot.ask,
      options: slot.options?.map((option) => ({ ...option, keywords: withWords(option.keywords, options[slot.key]?.[option.label]) })),
      skipWords: slot.skipWords && withWords(slot.skipWords, skipWords[slot.key]),
    })),
    confirm: swap ? text.confirm : flow.confirm,
    done: swap ? text.done : flow.done,
  };
};

/**
 * A scenario ready for the engine in one language: Swahili keywords always added, and in
 * Kiswahili every spoken line replaced. Labels, enquiry types and actions stay in English.
 */
export const localizeScenario = (scenario, language = 'en') => {
  const words = SW_KEYWORDS[scenario.id] || {};
  const text = language === 'sw' ? SW_TEXT[scenario.id] : null;
  const business = text ? { ...scenario.business, team: text.team } : scenario.business;
  const localized = {
    ...scenario,
    language,
    business,
    greeting: text?.greeting || scenario.greeting,
    tryAsking: text?.tryAsking || scenario.tryAsking,
    closedDayMessage: text?.closedDayMessage || scenario.closedDayMessage,
    knowledge: scenario.knowledge.map((item) => ({
      ...item,
      keywords: withWords(item.keywords, words.knowledge?.[item.id]),
      answer: text?.knowledge[item.id] || item.answer,
    })),
    guards: scenario.guards.map((guard) => ({
      ...guard,
      keywords: withWords(guard.keywords, words.guards?.[guard.id]),
      reply: text?.guards[guard.id] || guard.reply,
    })),
    flows: Object.fromEntries(Object.entries(scenario.flows).map(([id, flow]) => [id, localizeFlow(flow, {
      triggers: words.triggers?.[id],
      options: words.options,
      skipWords: words.skipWords,
      text: text?.flows[id],
      language,
    })])),
  };
  localized.commonKnowledge = commonKnowledge.map((item) => ({
    ...item,
    keywords: withWords(item.keywords, SW_KEYWORDS[item.id]),
    answer: language === 'sw' && SW_TEXT[item.id] ? SW_TEXT[item.id](localized) : (typeof item.answer === 'function' ? item.answer(localized) : item.answer),
  }));
  localized.sharedFlows = {
    callback: localizeFlow(callbackFlow, { text: SW_TEXT.callback, language }),
    urgentCallback: localizeFlow(urgentCallbackFlow, { text: SW_TEXT.urgentCallback, language }),
  };
  return localized;
};

// ---- The engine's own lines ------------------------------------------------------------------

const EN_FIELDS = {};
const SW_FIELDS = {
  name: 'jina', phone: 'namba ya simu', email: 'barua pepe', preferredDate: 'tarehe', preferredTime: 'muda',
  checkIn: 'tarehe ya kuingia', checkOut: 'tarehe ya kuondoka', guests: 'idadi ya wageni', roomType: 'aina ya chumba',
  service: 'huduma', company: 'jina la biashara', visitType: 'aina ya ziara', topic: 'sababu',
};

export const PHRASES = {
  en: {
    offers: {
      booking: 'Would you like me to request an appointment for you?',
      reservation: 'Would you like me to take your dates and pass them to reservations?',
      consultation: 'Would you like me to arrange a free consultation?',
      callback: 'Would you like a member of the team to call you back?',
    },
    retry: {
      name: 'Sorry, I didn’t catch the name. Could you say it again?',
      phone: 'I didn’t get a full phone number. Could you say it again, digit by digit?',
      email: 'I couldn’t make out the email address. Could you spell it, or say skip?',
      date: 'Which day did you mean? For example tomorrow, Friday, or the 12th of December.',
      checkOut: 'When will you be checking out? A date or a number of nights is fine.',
      guests: 'How many people will be staying?',
      time: 'Morning, afternoon or a particular time?',
    },
    openers: /^(Of course|Lovely|Happy to arrange that)\.\s*/,
    groupTooBig: 'For groups larger than 12, our events team handles the booking. How many will be in your group, or shall I note it as a group booking for 12?',
    guests: (count) => `${count} ${count === 1 ? 'guest' : 'guests'}`,
    otherDay: (message) => `${message} Which other day would work for you?`,
    checkOutBefore: (checkIn) => `Check-out needs to be after your check-in on ${checkIn}. When will you be leaving?`,
    backTo: (label, ask) => `Now, back to your ${label}. ${ask}`,
    noted: (items) => `Certainly. I’ve noted ${items.join(', ')}.`,
    notedValue: (value, type) => (type === 'date' || type === 'checkOut' ? value : inSentence(value)),
    anythingElse: 'Is there anything else I can help you with?',
    anythingElseShort: 'Is there anything else I can help with?',
    goodbye: (business) => `Thank you for calling ${business}. Have a lovely day. Goodbye.`,
    ended: 'This call has ended. Start a new demonstration to talk again.',
    notCaught: 'Sorry, I didn’t catch that. Could you say it again?',
    unfinished: (label) => `Before you go, I haven’t finished your ${label}, so the team won’t be able to follow it up.`,
    handover: (team) => `I’ll arrange for ${team} to call you back.`,
    whichDetail: 'No problem. Which detail should I change?',
    yesOrNo: (confirm) => `Sorry, I just need a yes or no. ${confirm}`,
    whichPart: (keys, labelFor) => `Which part should I change? For example the ${keys.map((key) => (EN_FIELDS[key] || labelFor(key)).toLowerCase()).join(', the ')}.`,
    struggling: 'I’m having trouble catching that, and I don’t want to get it wrong. Would you like a member of the team to call you back instead?',
    whichOption: (labels) => `Sorry, which would you like: ${labels.map((label) => label.toLowerCase()).join(', ')}?`,
    anotherWay: (ask) => `Sorry, could you say that another way? ${ask}`,
    noProblem: 'No problem. Is there anything else I can help with?',
    whatElse: 'Of course. What else can I help you with?',
    hello: (business) => `Hello! You’re through to ${business}. How can I help you today?`,
    welcome: 'You’re welcome. Is there anything else I can help with?',
    unknown: (offer) => `I’m sorry, I don’t have approved information about that, and I’d rather not guess. ${offer}`,
    stillThere: 'I’m still here. Take your time.',
  },
  sw: {
    offers: {
      booking: 'Ungependa nikuombee miadi?',
      reservation: 'Ungependa nichukue tarehe zako na kuzipeleka kwa timu ya uhifadhi?',
      consultation: 'Ungependa nikupangie mashauriano ya bure?',
      callback: 'Ungependa mmoja wa wafanyakazi wetu akupigie simu?',
    },
    retry: {
      name: 'Samahani, sikusikia jina vizuri. Unaweza kurudia?',
      phone: 'Sikupata namba kamili ya simu. Unaweza kuirudia, tarakimu moja moja?',
      email: 'Sikuelewa anwani ya barua pepe. Unaweza kuitaja herufi moja moja, au useme ruka?',
      date: 'Ulimaanisha siku gani? Kwa mfano kesho, Ijumaa, au tarehe kumi na mbili Desemba.',
      checkOut: 'Utaondoka lini? Unaweza kutaja tarehe au idadi ya usiku.',
      guests: 'Mtakuwa watu wangapi?',
      time: 'Asubuhi, mchana au saa fulani?',
    },
    openers: /^(Bila shaka|Vizuri|Nitafurahi kupanga hilo)\.\s*/,
    groupTooBig: 'Kwa vikundi vya zaidi ya watu kumi na wawili, timu yetu ya matukio hushughulikia uhifadhi. Mtakuwa watu wangapi, au niandike kama kikundi cha watu kumi na wawili?',
    guests: (count) => `${count} ${count === 1 ? 'guest' : 'guests'}`,
    otherDay: (message) => `${message} Siku gani nyingine ingekufaa?`,
    checkOutBefore: (checkIn) => `Siku ya kuondoka inapaswa kuwa baada ya siku ya kuingia, ${sv(checkIn)}. Utaondoka lini?`,
    backTo: (label, ask) => `Sasa, tuendelee na ${label}. ${ask}`,
    noted: (items) => `Sawa. Nimeandika ${items.join(', ')}.`,
    notedValue: (value) => sv(value),
    anythingElse: 'Kuna kitu kingine ninachoweza kukusaidia?',
    anythingElseShort: 'Kuna kitu kingine ninachoweza kukusaidia?',
    goodbye: (business) => `Asante kwa kupiga simu ${business}. Uwe na siku njema. Kwaheri.`,
    ended: 'Simu hii imekwisha. Anzisha maonyesho mapya ili kuzungumza tena.',
    notCaught: 'Samahani, sikusikia vizuri. Unaweza kurudia?',
    unfinished: (label) => `Kabla hujaondoka, sijamaliza ${label}, kwa hivyo timu haitaweza kulifuatilia.`,
    handover: (team) => `Nitaomba ${team} kukupigia simu.`,
    whichDetail: 'Hakuna shida. Nibadilishe taarifa ipi?',
    yesOrNo: (confirm) => `Samahani, nahitaji ndiyo au hapana tu. ${confirm}`,
    whichPart: (keys) => `Nibadilishe sehemu ipi? Kwa mfano ${keys.map((key) => SW_FIELDS[key] || key).join(', ')}.`,
    struggling: 'Ninapata shida kusikia hilo, na sitaki kukosea. Ungependa mmoja wa wafanyakazi akupigie simu badala yake?',
    whichOption: (labels) => `Samahani, ungependa ipi: ${labels.map((label) => sv(label)).join(', ')}?`,
    anotherWay: (ask) => `Samahani, unaweza kusema kwa njia nyingine? ${ask}`,
    noProblem: 'Hakuna shida. Kuna kitu kingine ninachoweza kukusaidia?',
    whatElse: 'Bila shaka. Nikusaidie na nini kingine?',
    hello: (business) => `Habari! Umefika ${business}. Nikusaidie vipi leo?`,
    welcome: 'Karibu sana. Kuna kitu kingine ninachoweza kukusaidia?',
    unknown: (offer) => `Samahani, sina taarifa iliyoidhinishwa kuhusu hilo, na sipendi kubahatisha. ${offer}`,
    stillThere: 'Niko hapa. Chukua muda wako.',
  },
};

export const phrasesFor = (language) => PHRASES[language] || PHRASES.en;
