import { useState } from 'react';
import { Link } from 'react-router-dom';
import { analyticsChoice, chooseAnalytics, isMeasured } from '../lib/analytics';

const button = 'min-h-11 flex-1 rounded-full border border-ink px-5 text-sm font-medium text-ink transition-colors hover:bg-mist';

/** Asks before Google Analytics loads. Both answers are equally easy to give. */
const AnalyticsNotice = () => {
  const [isOpen, setIsOpen] = useState(() => isMeasured && !analyticsChoice());
  if (!isOpen) return null;

  const choose = (choice) => {
    chooseAnalytics(choice);
    setIsOpen(false);
  };

  return (
    <section aria-label="Visitor statistics" className="fixed inset-x-4 bottom-4 z-[80] rounded-xl border border-line bg-paper p-5 text-ink shadow-xl sm:right-auto sm:max-w-sm">
      <p className="text-sm leading-6">
        May we use Google Analytics cookies to see how people find and use this site, and which adverts work? <Link to="/privacy" className="font-medium text-brand-deep underline">Privacy</Link>
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" className={button} onClick={() => choose('denied')}>No thanks</button>
        <button type="button" className={button} onClick={() => choose('granted')}>Yes, that’s fine</button>
      </div>
    </section>
  );
};

export default AnalyticsNotice;
