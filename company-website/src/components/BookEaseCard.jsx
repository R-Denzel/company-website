import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { photos } from '../bookease/data';
import Mark from '../bookease/Mark';
import { SafeImage } from '../bookease/ui';

/** Featured card for the BookEase concept demo on the Work page. */
const BookEaseCard = () => (
  <Link to="/work/bookease" className="group grid overflow-hidden rounded-2xl border border-brand-pale bg-brand-pale/40 text-ink transition-colors duration-500 hover:bg-brand-pale/60 lg:grid-cols-2">
    <div className="p-7 sm:p-10">
      <span className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-medium">Product concept · Interactive demo</span>
      <h3 className="mt-6"><Mark /></h3>
      <p className="mt-2 font-semibold text-brand-deep">Smart Booking. Better Business.</p>
      <p className="mt-4 max-w-lg leading-7 text-muted">A proposed booking and business management platform for salons, barbershops, spas and studios. Try it as a customer, an owner and an employee.</p>
      <span className="mt-7 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-ink px-6 font-medium text-paper group-hover:bg-brand-deep">
        View BookEase<ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:-rotate-45" />
      </span>
    </div>
    <div className="relative min-h-56">
      <SafeImage photo={photos.interior} width={900} className="absolute inset-0 h-full w-full" />
    </div>
  </Link>
);

export default BookEaseCard;
