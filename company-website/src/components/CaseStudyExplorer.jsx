import { useMemo, useState } from 'react';
import CaseStudyCard from './CaseStudyCard';
import { findConsultancyArea } from '../content/consultancy';
import { caseStudyIndustries, industryCaseStudies } from '../content/industryCaseStudies';

const ALL = 'all';

// Only services that at least one case study covers, in consultancy order.
const serviceIds = [...new Set(industryCaseStudies.flatMap((study) => study.services))];

const Chip = ({ isActive, onClick, children }) => (
  <button
    type="button"
    aria-pressed={isActive}
    onClick={onClick}
    className={`min-h-10 rounded-full border px-4 text-sm font-medium transition-colors duration-300 ease-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 ${
      isActive ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-ink hover:border-ink/40'
    }`}
  >
    {children}
  </button>
);

const FilterRow = ({ label, value, options, onChange }) => (
  <div role="group" aria-label={label} className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:gap-6">
    <p className="w-20 shrink-0 text-sm text-muted">{label}</p>
    <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
      <Chip isActive={value === ALL} onClick={() => onChange(ALL)}>All</Chip>
      {options.map(([id, name]) => (
        <span key={id} className="shrink-0"><Chip isActive={value === id} onClick={() => onChange(id)}>{name}</Chip></span>
      ))}
    </div>
  </div>
);

/** Filterable grid of research case studies. The first match is shown large. */
const CaseStudyExplorer = () => {
  const [industry, setIndustry] = useState(ALL);
  const [service, setService] = useState(ALL);

  const shown = useMemo(() => industryCaseStudies.filter((study) => (
    (industry === ALL || study.industry === industry) && (service === ALL || study.services.includes(service))
  )), [industry, service]);

  const reset = () => {
    setIndustry(ALL);
    setService(ALL);
  };

  return (
    <div>
      <div className="space-y-4 border-y border-line py-6">
        <FilterRow label="Industry" value={industry} options={caseStudyIndustries.map((name) => [name, name])} onChange={setIndustry} />
        <FilterRow label="Service" value={service} options={serviceIds.map((id) => [id, findConsultancyArea(id)?.short || id])} onChange={setService} />
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 text-sm text-muted">
        <p aria-live="polite">
          Showing {shown.length} of {industryCaseStudies.length} case studies
        </p>
        {(industry !== ALL || service !== ALL) && (
          <button type="button" onClick={reset} className="text-link font-medium text-brand-deep">Clear filters</button>
        )}
      </div>

      {shown.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line p-10 text-center">
          <p className="text-muted">No case study matches both filters yet.</p>
          <button type="button" onClick={reset} className="text-link mt-3 font-medium text-brand-deep">Show all case studies</button>
        </div>
      ) : (
        // Keyed by the filters, so matching cards rise in again after each change.
        <ul key={`${industry}-${service}`} className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((study, index) => (
            <li
              key={study.id}
              className={`rise-in ${index === 0 && shown.length > 2 ? 'md:col-span-2' : ''}`}
              style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }}
            >
              <CaseStudyCard
                study={study}
                number={industryCaseStudies.indexOf(study) + 1}
                isFeatured={index === 0 && shown.length > 2}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CaseStudyExplorer;
