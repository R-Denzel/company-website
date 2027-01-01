import { track } from '@vercel/analytics';
import { GA_ID } from '../content/site';

const CHOICE = 'ft-analytics';
// Only the real site is measured, so the Vercel copy and local work do not mix into the numbers.
export const isMeasured = Boolean(GA_ID) && ['www.futuretechafrica.com', 'futuretechafrica.com'].includes(window.location.hostname);

let isLoaded = false;

/** 'granted', 'denied' or null when the visitor has not chosen. */
export const analyticsChoice = () => {
  try {
    return window.localStorage.getItem(CHOICE);
  } catch {
    return null;
  }
};

function gtag() {
  // Google's script reads the arguments object itself, not an array.
  window.dataLayer.push(arguments);
}

const load = () => {
  if (isLoaded || !isMeasured) return;
  isLoaded = true;
  window.dataLayer = window.dataLayer || [];
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied' });
  gtag('js', new Date());
  gtag('config', GA_ID);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(script);
};

/** Saves the visitor's choice. Turning it off also removes Google's cookies. */
export const chooseAnalytics = (choice) => {
  try {
    window.localStorage.setItem(CHOICE, choice);
  } catch {
    // Storage can be refused; the choice then lasts until the page is reloaded.
  }
  if (GA_ID) window[`ga-disable-${GA_ID}`] = choice !== 'granted';
  if (choice === 'granted') {
    load();
    return;
  }
  document.cookie.split(';').map((entry) => entry.split('=')[0].trim()).filter((name) => /^_g(a|cl)/.test(name)).forEach((name) => {
    ['', '; domain=.futuretechafrica.com'].forEach((domain) => { document.cookie = `${name}=; max-age=0; path=/${domain}`; });
  });
};

if (analyticsChoice() === 'granted') load();

/** Records a named event. Never pass names, contact details or message text. */
export const logEvent = (name, details = {}) => {
  try {
    track(name, details);
    if (isLoaded) {
      gtag('event', name, details);
      // Google's own name for an enquiry, so Google Ads can count it.
      if (name === 'enquiry_completed' && details.channel === 'email') gtag('event', 'generate_lead', details);
    }
  } catch {
    // Analytics must never break a page.
  }
};
