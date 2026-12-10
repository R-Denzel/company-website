import { CalendarCheck2 } from 'lucide-react';

/** The BookEase name and mark. */
const Mark = ({ className = '' }) => (
  <span className={`inline-flex items-center gap-2 ${className}`}>
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-be-charcoal text-be-champagne"><CalendarCheck2 aria-hidden="true" className="h-5 w-5" /></span>
    <span className="font-elegant text-2xl font-semibold leading-none">BookEase</span>
  </span>
);

export default Mark;
