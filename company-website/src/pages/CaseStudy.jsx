import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Info } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button';
import CallToAction from '../components/CallToAction';
import EvidenceChart from '../components/EvidenceChart';
import Headline from '../components/Headline';
import Photo from '../components/Photo';
import usePageMotion from '../hooks/usePageMotion';
import useSeo from '../hooks/useSeo';
import { findConsultancyArea } from '../content/consultancy';
import { caseStudyLabel, findIndustryCaseStudy, industryCaseStudies } from '../content/industryCaseStudies';
import { researchSources } from '../content/researchSources';
import { photos } from '../data/photos';
import { prefersReducedMotion } from '../lib/gsap';
import { useMarket } from '../lib/preferences';

const sections = [
  ['overview', 'Overview'],
  ['challenge', 'The challenge'],
  ['research', 'Research and insights'],
  ['approach', 'Our approach'],
  ['solution', 'Proposed solution'],
  ['impact', 'Expected impact'],
  ['takeaways', 'Key takeaways'],
  ['services', 'Related services'],
  ['sources', 'Sources'],
];

/** Marks the section nearest the top of the screen as the reader's current place. */
const useCurrentSection = () => {
  const [current, setCurrent] = useState(sections[0][0]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let found = sections[0][0];
      sections.forEach(([id]) => {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= line) found = id;
      });
      setCurrent(found);
    };
    const handleScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return current;
};

const goTo = (id) => (event) => {
  event.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
};

const Section = ({ id, index, title, children, note }) => (
  <section id={id} className="scroll-mt-28 border-t border-line py-14 first:border-t-0 first:pt-0 sm:py-16" aria-labelledby={`${id}-title`}>
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
      <span aria-hidden="true" className="font-display text-sm font-medium tabular-nums text-brand-deep">{String(index).padStart(2, '0')}</span>
      <h2 id={`${id}-title`} className="text-subheading">{title}</h2>
      {note && <span className="rounded-full border border-line px-3 py-0.5 text-xs font-medium text-muted">{note}</span>}
    </div>
    <div className="mt-6">{children}</div>
  </section>
);

const Detail = ({ study }) => {
  const motion = usePageMotion();
  const market = useMarket();
  const navigate = useNavigate();
  const current = useCurrentSection();
  useSeo(`${study.title} · Case study`, study.summary);

  const position = industryCaseStudies.indexOf(study);
  const previous = industryCaseStudies[(position - 1 + industryCaseStudies.length) % industryCaseStudies.length];
  const next = industryCaseStudies[(position + 1) % industryCaseStudies.length];
  const cite = (key) => study.sources.indexOf(key) + 1;
  const Citation = ({ source }) => (
    <a href="#sources" onClick={goTo('sources')} className="ml-1 align-super text-[0.7em] font-medium text-brand-deep hover:underline">
      [{cite(source)}]<span className="sr-only">, see source {cite(source)}</span>
    </a>
  );
  const services = study.services.map(findConsultancyArea).filter(Boolean);
  const discuss = () => navigate('/contact', { state: { enquiry: { market: market.code, service: `Case study: ${study.title}` } } });

  return (
    <div ref={motion}>
      <section className="on-ink logo-ground relative text-paper">
        <div className="shell section">
          <nav aria-label="Breadcrumb" data-fade className="text-sm text-muted-invert">
            <Link to="/work" className="text-link">Work</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <Link to="/work#case-studies" className="text-link">Case studies</Link>
          </nav>
          <span data-fade className="mt-8 inline-flex rounded-full border border-paper/25 px-3 py-1 text-xs font-medium">
            {caseStudyLabel}
          </span>
          <h1 data-split data-delay="0.1" className="mt-5 max-w-4xl text-heading"><Headline text={study.title} /></h1>
          <p data-fade data-delay="0.15" className="mt-5 max-w-2xl text-lead text-muted-invert">{study.summary}</p>

          <dl data-fade data-delay="0.2" className="mt-12 grid gap-6 border-t border-ink-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Industry', study.industry],
              ['Organisation', study.organisation],
              ['Region', study.region],
              ['Consultancy services', services.map((area) => area.short).join(', ')],
            ].map(([term, value]) => (
              <div key={term}>
                <dt className="text-xs uppercase tracking-[0.14em] text-muted-invert">{term}</dt>
                <dd className="mt-2 text-sm leading-6">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div data-rule aria-hidden="true" className="streak" />
      </section>

      <div className="shell pt-10">
        <p data-fade className="flex gap-3 rounded-xl border border-line bg-mist p-5 text-sm leading-6 text-muted">
          <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand-deep" />
          <span>
            <strong className="font-medium text-ink">This is an industry scenario, not a client engagement.</strong>{' '}
            The research figures come from the published sources listed at the end. The approach, solution and expected
            impact are FutureTech Africa’s proposal and have not been measured in a real deployment.
          </span>
        </p>
      </div>

      <div className="shell grid gap-12 pb-16 pt-14 sm:pb-24 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-28">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">On this page</p>
            <ol className="mt-4 space-y-1 border-l border-line">
              {sections.map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={goTo(id)}
                    aria-current={current === id ? 'location' : undefined}
                    className={`-ml-px block border-l py-1.5 pl-4 text-sm transition-colors duration-300 ${
                      current === id ? 'border-brand-deep font-medium text-ink' : 'border-transparent text-muted hover:text-ink'
                    }`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="min-w-0">
          <Section id="overview" index={1} title="Overview">
            <div className={`grid gap-8 ${photos[study.photo] ? 'xl:grid-cols-[minmax(0,1fr)_20rem]' : ''}`}>
              <div>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div className="border-l-2 border-brand pl-4">
                    <dt className="text-sm text-muted">Industry</dt>
                    <dd className="mt-1 font-medium">{study.overview.industry}</dd>
                  </div>
                  <div className="border-l-2 border-brand pl-4">
                    <dt className="text-sm text-muted">Organisation type</dt>
                    <dd className="mt-1 font-medium">{study.organisation}</dd>
                  </div>
                </dl>
                <p className="mt-8 max-w-2xl text-lead">{study.overview.context}</p>
              </div>
              {photos[study.photo] && <Photo {...photos[study.photo]} className="slant aspect-[4/3] !rounded-none sm:aspect-[16/10] xl:aspect-[4/5] [&>figcaption]:right-[13%]" />}
            </div>
          </Section>

          <Section id="challenge" index={2} title="The challenge">
            <div className="max-w-2xl space-y-5 leading-8">
              {study.challenge.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </Section>

          <Section id="research" index={3} title="Research and insights" note="Published research">
            <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2">
              {study.insights.map((insight) => (
                <li key={insight.text} data-fade className="bg-paper p-6 sm:p-7">
                  <p className="font-display text-[2rem] font-semibold leading-none tracking-tight text-brand-deep">{insight.figure}</p>
                  <p className="mt-4 leading-7 text-muted">
                    {insight.text}
                    <Citation source={insight.source} />
                  </p>
                  <p className="mt-3 text-xs text-muted">{researchSources[insight.source].publisher}, {researchSources[insight.source].year}</p>
                </li>
              ))}
            </ul>
            <div data-fade className="mt-8">
              <EvidenceChart chart={study.chart} citation={<>Source <Citation source={study.chart.source} /></>} />
            </div>
          </Section>

          <Section id="approach" index={4} title="Our approach" note="Our proposal">
            <ol className="relative grid gap-8 md:grid-cols-2 xl:grid-cols-4 xl:gap-6">
              <span aria-hidden="true" className="absolute left-0 right-0 top-5 hidden h-px bg-gradient-to-r from-brand via-brand-light to-line xl:block" />
              {study.approach.map((step, index) => (
                <li key={step.title} data-fade className="relative">
                  <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-ink font-display text-sm font-semibold text-brand-light ring-4 ring-paper">
                    {index + 1}
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 leading-7 text-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="solution" index={5} title="Proposed solution" note="Our proposal">
            <p className="max-w-2xl text-lead">{study.solution.intro}</p>
            <ul className="mt-8 grid gap-x-10 md:grid-cols-2">
              {study.solution.components.map((component) => (
                <li key={component.name} data-fade className="flex gap-4 border-t border-line py-5">
                  <Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-brand-deep" />
                  <div>
                    <h3 className="font-medium">{component.name}</h3>
                    <p className="mt-1 leading-7 text-muted">{component.text}</p>
                  </div>
                </li>
              ))}
            </ul>

            <h3 className="mt-12 font-display text-lg font-semibold">Implementation in phases</h3>
            <ol className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
              {study.solution.phases.map((phase, index) => (
                <li
                  key={phase.name}
                  data-fade
                  className="on-ink relative overflow-hidden rounded-lg p-5 text-paper"
                  style={{ backgroundColor: ['#140B45', '#1A1667', '#1525B7', '#1F5FD0'][index % 4] }}
                >
                  <p className="font-display text-xs font-medium uppercase tracking-[0.14em] text-brand-light">Phase {index + 1}</p>
                  <p className="mt-2 font-display text-lg font-semibold">{phase.name}</p>
                  <p className="mt-1 text-sm leading-6 text-paper/85">{phase.text}</p>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="impact" index={6} title="Expected impact" note="Projected, not measured">
            <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
              {study.impact.map((entry) => (
                <li key={entry.area} data-fade className="bg-paper p-6">
                  <p className="text-sm font-medium text-brand-deep">{entry.area}</p>
                  <p className="mt-2 leading-7">{entry.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-2xl text-sm text-muted">
              These are the benefits we would aim for and measure in a pilot. We do not quote savings or percentages until they have been measured.
            </p>
          </Section>

          <Section id="takeaways" index={7} title="Key takeaways">
            <ol className="on-ink logo-ground overflow-hidden rounded-xl text-paper">
              {study.takeaways.map((takeaway, index) => (
                <li key={takeaway} data-fade className="flex gap-5 border-t border-ink-line p-6 first:border-t-0 sm:p-8">
                  <span className="font-display text-3xl font-semibold leading-none text-brand-light tabular-nums">{index + 1}</span>
                  <p className="font-display text-lg leading-7 sm:text-xl">{takeaway}</p>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="services" index={8} title="Related consultancy services">
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {services.map((area) => {
                const Icon = area.icon;
                return (
                  <li key={area.id} data-fade>
                    <Link to={`/consultancy#${area.id}`} className="group flex h-full items-start gap-4 rounded-xl border border-line p-5 transition-colors duration-300 hover:border-brand-deep/40">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-pale text-brand-deep transition-colors duration-300 group-hover:bg-ink group-hover:text-brand-light">
                        <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.6} />
                      </span>
                      <span>
                        <span className="block font-medium leading-6">{area.name}</span>
                        <span className="mt-1 inline-flex items-center gap-1 text-sm text-brand-deep">
                          See services
                          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Section>

          <Section id="sources" index={9} title="Sources">
            <ol className="space-y-4">
              {study.sources.map((key, index) => {
                const source = researchSources[key];
                return (
                  <li key={key} className="flex gap-4 text-sm leading-6">
                    <span className="w-6 shrink-0 font-medium tabular-nums text-brand-deep">[{index + 1}]</span>
                    <span>
                      {source.publisher} ({source.year}).{' '}
                      <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-link font-medium">
                        {source.title}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                      <ArrowUpRight aria-hidden="true" className="ml-1 inline h-3.5 w-3.5 text-muted" />
                    </span>
                  </li>
                );
              })}
            </ol>
          </Section>
        </article>
      </div>

      <nav aria-label="More case studies" className="shell grid gap-px overflow-hidden border-y border-line bg-line md:grid-cols-2">
        {[[previous, 'Previous'], [next, 'Next']].map(([entry, label]) => (
          <Link key={label} to={`/work/case-studies/${entry.id}`} className={`group bg-paper py-8 md:px-8 ${label === 'Next' ? 'md:text-right' : ''}`}>
            <span className={`flex items-center gap-2 text-sm text-muted ${label === 'Next' ? 'md:justify-end' : ''}`}>
              {label === 'Previous' && <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />}
              {label} case study
              {label === 'Next' && <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />}
            </span>
            <span className="mt-2 block text-subheading transition-colors duration-300 group-hover:text-brand-deep">{entry.title}</span>
          </Link>
        ))}
      </nav>

      <CallToAction title="Facing a similar challenge?" text="Tell us where your organisation is today. We will help you work out the right first step, with evidence.">
        <Button size="lg" onClick={discuss}>Discuss your challenge</Button>
        <Button size="lg" variant="secondary" to="/work#case-studies">All case studies</Button>
      </CallToAction>
    </div>
  );
};

const CaseStudy = () => {
  const { id } = useParams();
  const study = findIndustryCaseStudy(id);
  // Keyed so moving to another case study starts its page afresh.
  return study ? <Detail key={study.id} study={study} /> : <Navigate to="/work#case-studies" replace />;
};

export default CaseStudy;
