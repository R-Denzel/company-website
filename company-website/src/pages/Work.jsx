import { ArrowDown, ArrowUpRight } from 'lucide-react';
import BookEaseCard from '../components/BookEaseCard';
import Button from '../components/Button';
import CallToAction from '../components/CallToAction';
import CaseStudyExplorer from '../components/CaseStudyExplorer';
import PageIntro from '../components/PageIntro';
import ProjectGrid from '../components/ProjectGrid';
import usePageMotion from '../hooks/usePageMotion';
import useSeo from '../hooks/useSeo';
import { caseStudyStandard, concepts, publishedCaseStudies } from '../content/caseStudies';
import StatusBadge from '../components/StatusBadge';
import VoiceBridgeCard from '../components/voicebridge/VoiceBridgeCard';
import { productCards, sampleCards } from '../data/portfolio';

const formatMilestoneDate = (isoDate) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${isoDate}T00:00:00Z`));

const Work = () => {
  const motion = usePageMotion();
  useSeo('Work', 'Research-based case studies, product walkthroughs, demonstration websites and concepts from FutureTech Africa.');

  return (
    <div ref={motion}>
      <PageIntro title="Work you can open and try.">
        Research-based case studies, our own products, demonstrations and early concepts, each clearly labelled for what it is.
      </PageIntro>

      <nav aria-label="Work sections" className="shell grid divide-y divide-line border-b border-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {[
          ['#case-studies', 'Case studies', 'Research-backed explorations of business challenges and how we would solve them.'],
          ['#projects', 'Projects and solutions', 'Products, websites and applications you can open and try today.'],
          ['#voicebridge', 'AI demonstration', 'VoiceBridge AI, a receptionist you can talk to in your browser.'],
        ].map(([href, title, text]) => (
          <a key={href} href={href} className="group py-8 md:px-8 md:first:pl-0 md:last:pr-0">
            <span className="flex items-center gap-2 text-subheading transition-colors duration-300 group-hover:text-brand-deep">
              {title}
              <ArrowDown aria-hidden="true" className="h-5 w-5 transition-transform duration-300 ease-soft group-hover:translate-y-0.5" />
            </span>
            <span className="mt-2 block max-w-md text-muted">{text}</span>
          </a>
        ))}
      </nav>

      <section id="case-studies" className="shell scroll-mt-24 section" aria-labelledby="cases-heading">
        <div className="split mb-10">
          <h2 id="cases-heading" data-split className="text-heading">Case studies</h2>
          <div data-fade>
            <p className="max-w-xl text-muted">
              Challenges we see across East African organisations, the published research behind them, and how we would approach each one.
            </p>
            <p className="mt-3 max-w-xl text-sm text-muted">
              These are industry scenarios, not client engagements. Research figures are cited; solutions and outcomes are our proposals.
            </p>
          </div>
        </div>
        <CaseStudyExplorer />
      </section>

      <section id="client-work" className="shell scroll-mt-24 border-t border-line section" aria-labelledby="client-heading">
        <div className="split">
          <h2 id="client-heading" data-split className="text-heading">Client case studies</h2>
          <div data-fade>
            {publishedCaseStudies.length === 0 && (
              <p className="max-w-xl text-muted">
                No client case studies are published yet. We publish one only with the customer’s permission and results we can evidence. Each will meet this standard:
              </p>
            )}
          </div>
        </div>
        {publishedCaseStudies.map((study) => (
          <article key={study.id} className="mt-10 border-t border-line pt-8">
            <h3 className="text-subheading">{study.customer}</h3>
            <p className="mt-1 text-sm text-muted">{study.sector} · {study.country}</p>
            <p className="mt-4 max-w-3xl leading-7">{study.problem} {study.solution}</p>
            <p className="mt-3 max-w-3xl leading-7">{study.baseline} {study.outcome}</p>
            <p className="mt-3 max-w-3xl text-sm text-muted">{study.disclosure}</p>
          </article>
        ))}
        <dl className="mt-12 grid gap-x-16 md:grid-cols-2">
          {caseStudyStandard.map(([title, text]) => (
            <div key={title} data-fade className="border-t border-line py-6">
              <dt className="font-medium">{title}</dt>
              <dd className="mt-2 leading-7 text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="projects" className="shell scroll-mt-24 border-t border-line section" aria-labelledby="walk-heading">
        <div className="split mb-10">
          <h2 id="walk-heading" data-split className="text-heading">Product walkthroughs</h2>
          <p data-fade className="max-w-xl text-muted">Our own products, in beta or in development. These are not customer case studies.</p>
        </div>
        <ProjectGrid items={productCards} />
      </section>

      <section id="demonstrations" className="shell scroll-mt-24 border-t border-line section" aria-labelledby="sample-heading">
        <div className="split mb-10">
          <h2 id="sample-heading" data-split className="text-heading">Demonstrations and sample builds</h2>
          <p data-fade className="max-w-xl text-muted">
            Sample websites for an invented perfume house and tech shop, and a product concept you can try. They are not client projects.
          </p>
        </div>
        <ProjectGrid items={sampleCards} />
        <div data-fade className="mt-10">
          <BookEaseCard />
        </div>
      </section>

      <section id="voicebridge" className="shell scroll-mt-24 border-t border-line section" aria-labelledby="voicebridge-heading">
        <div className="split mb-10">
          <h2 id="voicebridge-heading" data-split className="text-heading">AI demonstration</h2>
          <p data-fade className="max-w-xl text-muted">
            A working example of what we build in AI and business automation. Talk to it in your browser; the businesses in it are fictional.
          </p>
        </div>
        <div data-fade>
          <VoiceBridgeCard />
        </div>
      </section>

      <section className="shell border-t border-line section" aria-labelledby="concept-heading">
        <div className="split">
          <h2 id="concept-heading" data-split className="text-heading">Concepts in development</h2>
          <p data-fade className="max-w-xl text-muted">
            Early products and ideas we are developing. Items marked beta are available to early users; concepts are not yet launched.
          </p>
        </div>
        <div className="mt-10">
          {concepts.map((concept) => (
            <article key={concept.name} data-fade className="grid gap-3 border-t border-line py-8 lg:grid-cols-2 lg:gap-16">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-subheading">{concept.name}</h3>
                  {concept.status && <StatusBadge status={concept.status} />}
                </div>
                <p className="mt-1 text-sm text-muted">{concept.category}</p>
                {concept.milestone && (
                  <p className="mt-3 text-sm text-ink">
                    <span className="text-muted">{concept.milestone.label}: </span>
                    <time dateTime={concept.milestone.date} className="font-medium">
                      {formatMilestoneDate(concept.milestone.date)}
                    </time>
                  </p>
                )}
              </div>
              <div className="max-w-xl">
                <p className="text-muted">{concept.description}</p>
                {concept.link && (
                  <a
                    href={concept.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-5 inline-flex items-center gap-2 text-sm font-medium text-brand-deep"
                  >
                    {concept.link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 ease-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <CallToAction title="Have a project in mind?" text="Tell us what you’re working on and what you need next.">
        <Button size="lg" to="/contact">Start a project</Button>
      </CallToAction>
    </div>
  );
};

export default Work;
