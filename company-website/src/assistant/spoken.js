// What Danielle says aloud. The screen can show lists and symbols; a person speaking would not
// read "UGX 950,000 – 1,650,000" or a bullet point, so the words are rewritten for the ear.

const CURRENCY = { en: { UGX: 'Uganda shillings', KES: 'Kenya shillings' }, sw: { UGX: 'shilingi za Uganda', KES: 'shilingi za Kenya' } };

const forTheEar = (text, language) => {
  const join = language === 'sw' ? 'hadi' : 'to';
  const money = (code, low, high) => {
    const figure = high ? `${low} ${join} ${high}` : low;
    return language === 'sw' ? `${CURRENCY.sw[code]} ${figure}` : `${figure} ${CURRENCY.en[code]}`;
  };
  return text
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/\b(UGX|KES) ([\d,]*\d)(?:\s*–\s*([\d,]*\d))?\+?/g, (match, code, low, high) => money(code, low, high))
    .replace(/MyDuka/g, 'My Duka')
    .replace(/CheckinHQ/g, 'Check-in H Q')
    .replace(/\bSEO\b/g, 'S E O')
    .replace(/\bPOS\b/g, 'point of sale')
    .replace(/&/g, language === 'sw' ? 'na' : 'and')
    .replace(/[“”"•]/g, '')
    .replace(/\s*[–—]\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
};

const ON_SCREEN = { en: 'I’ve put the details on screen.', sw: 'Maelezo yako kwenye skrini.' };

// Nobody wants phone numbers and email addresses read out, so contact answers get their own sentence.
const CONTACT = /\+\d[\d ]{8,}\d|\S+@\S+\.\w+/;
const REACH_US = {
  en: 'You can reach our team on WhatsApp or by email. I’ve put the details on screen.',
  sw: 'Unaweza kuwasiliana na timu yetu kwa WhatsApp au barua pepe. Maelezo yako kwenye skrini.',
};

/** The spoken version of a reply: short answers in full, long lists summed up. */
export const spoken = ({ text, language = 'en' }) => {
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);
  if (CONTACT.test(text) && lines.length <= 2) return REACH_US[language];
  if (lines.length <= 2) return forTheEar(lines.join(' '), language);

  const totals = lines.filter((line) => /^(Estimated total|Plus monthly|Jumla inayokadiriwa|Pamoja na kila mwezi)/.test(line));
  const opening = lines.find((line) => !line.startsWith('•')) || '';
  const closing = lines.at(-1);
  const parts = totals.length
    ? [...totals.map((line) => `${line}.`), ON_SCREEN[language]]
    // The heading, what's on screen, and a closing question if she asked one.
    : [opening.replace(/:$/, '.'), ON_SCREEN[language], closing !== opening && closing.endsWith('?') ? closing : ''];
  return forTheEar(parts.filter(Boolean).join(' '), language);
};
