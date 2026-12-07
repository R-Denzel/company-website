import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import CallToAction from '../components/CallToAction';
import ConsultancyTile from '../components/ConsultancyTile';
import PageIntro from '../components/PageIntro';
import usePageMotion from '../hooks/usePageMotion';
import useSeo from '../hooks/useSeo';
import { consultancyAreas, consultancyCta, consultancyIntro } from '../content/consultancy';
import { useMarket } from '../lib/preferences';

const Consultancy = () => {
  const motion = usePageMotion();
  const market = useMarket();
  const navigate = useNavigate();
  useSeo('Business & Technology Consultancy', consultancyIntro.subheading);

  const discuss = () => navigate('/contact', { state: { enquiry: { market: market.code, service: consultancyCta.service } } });

  return (
    <div ref={motion}>
      <PageIntro title={consultancyIntro.title}>{consultancyIntro.subheading}</PageIntro>

      <section className="shell section" aria-labelledby="consultancy-heading">
        <div className="split">
          <h2 id="consultancy-heading" data-split className="text-heading">Our consultancy services</h2>
          <div data-fade>
            <p className="max-w-xl text-muted">{consultancyIntro.supporting}</p>
            <p className="mt-4 text-sm text-muted">Hover over or tap an area to see the services it covers.</p>
          </div>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {consultancyAreas.map((area, index) => (
            <li key={area.id} id={area.id} data-fade className="scroll-mt-28">
              <ConsultancyTile area={area} index={index} />
            </li>
          ))}
        </ul>
      </section>

      <CallToAction title={consultancyCta.title} text={consultancyCta.text}>
        <Button size="lg" onClick={discuss}>{consultancyCta.button}</Button>
      </CallToAction>
    </div>
  );
};

export default Consultancy;
