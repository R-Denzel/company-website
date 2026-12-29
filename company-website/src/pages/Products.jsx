import Button from '../components/Button';
import CallToAction from '../components/CallToAction';
import PageIntro from '../components/PageIntro';
import ProjectGrid from '../components/ProjectGrid';
import usePageMotion from '../hooks/usePageMotion';
import useSeo from '../hooks/useSeo';
import { productCards } from '../data/portfolio';

const Products = () => {
  const motion = usePageMotion();
  useSeo('Products', 'MyDuka, Payro, CheckinHQ and PropTrack: FutureTech Africa products in beta and in development.');

  return (
    <div ref={motion}>
      <PageIntro title="Our products.">
        Three products in beta that you can open today, and PropTrack, which is still in development. Each page separates what works now from what is not ready or confirmed.
      </PageIntro>

      <section className="shell section">
        <ProjectGrid items={productCards} />
      </section>

      <CallToAction title="Want to try one?" text="Ask for a walkthrough and tell us how your business works today.">
        <Button size="lg" to="/contact">Request a demo</Button>
      </CallToAction>
    </div>
  );
};

export default Products;
