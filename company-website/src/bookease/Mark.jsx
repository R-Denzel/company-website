import { CalendarCheck2 } from 'lucide-react';

/** The BookEase name and mark. */
const Mark = ({ className = '', onDark = false }) => (
  <span className={`inline-flex items-center gap-2 ${className}`}>
    <span className={`grid h-9 w-9 place-items-center rounded-xl text-brand-light ${onDark ? 'bg-paper/10' : 'bg-ink'}`}><CalendarCheck2 aria-hidden="true" className="h-5 w-5" /></span>
    <span className="font-elegant text-2xl font-semibold leading-none">BookEase</span>
  </span>
);

export default Mark;
