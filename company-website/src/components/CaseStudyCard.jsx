import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { caseStudyLabel } from '../content/industryCaseStudies';

/**
 * Case study card on the logo's navy ground, led by one published figure.
 * The slanted blade on the right repeats the lean of the logo mark.
 */
const CaseStudyCard = ({ study, number, isFeatured = false }) => (
  <Link
    to={`/work/case-studies/${study.id}`}
    className="group on-ink logo-ground relative flex h-full min-h-[25rem] flex-col overflow-hidden rounded-xl p-7 text-paper outline-none ring-brand-light ring-offset-2 focus-visible:ring-2 sm:p-8"
  >
    <span
      aria-hidden="true"
      className="slant pointer-events-none absolute -right-10 top-0 h-full w-40 bg-brand-glow/25 transition-transform duration-700 ease-soft group-hover:-translate-x-4"
    />
    <span
      aria-hidden="true"
      className="slant pointer-events-none absolute -right-2 top-0 h-full w-16 bg-brand/10 transition-transform duration-700 ease-soft group-hover:-translate-x-8"
    />

    <div className="relative flex items-center justify-between gap-4">
      <span className="rounded-full border border-paper/20 px-3 py-1 text-xs font-medium text-muted-invert">{caseStudyLabel}</span>
      <span className="font-display text-sm font-medium tabular-nums text-muted-invert">{String(number).padStart(2, '0')}</span>
    </div>

    <div className={`relative mt-10 ${isFeatured ? 'lg:max-w-xl' : ''}`}>
      <p className={`font-display font-semibold leading-none tracking-tight text-brand-light ${isFeatured ? 'text-[clamp(3.5rem,7vw,6rem)]' : 'text-[clamp(3rem,5vw,4.25rem)]'}`}>
        {study.keyFigure.value}
      </p>
      <p className="mt-3 max-w-xs text-sm leading-6 text-muted-invert">{study.keyFigure.label}</p>
    </div>

    <div className="relative mt-auto pt-10">
      <span aria-hidden="true" className="block h-px w-full origin-left scale-x-[0.35] bg-gradient-to-r from-brand to-brand-light/0 transition-transform duration-700 ease-soft group-hover:scale-x-100" />
      <p className="mt-5 text-sm text-muted-invert">{study.industry} · {study.region}</p>
      <h3 className="mt-2 text-subheading">{study.title}</h3>
      {isFeatured && <p className="mt-3 hidden max-w-2xl leading-7 text-muted-invert lg:block">{study.summary}</p>}
      <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-brand-light">
        Read the case study
        <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 ease-soft group-hover:translate-x-1" />
      </span>
    </div>
  </Link>
);

export default CaseStudyCard;
