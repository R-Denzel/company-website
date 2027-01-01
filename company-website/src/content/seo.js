// Title and description of every public page, in one place. The browser uses it as people move
// around (hooks/useSeo.js); the build uses it for the page files and the sitemap (scripts/seo.mjs).
import { caseStudyLabel, industryCaseStudies } from './industryCaseStudies';
import { marketList } from './markets';
import { allPillars } from './pillars';
import { products } from './products';
import { SITE_NAME } from './site';

const page = (path, title, description, extra) => ({ path, title: title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | Software, Websites & Business Systems`, description, ...extra });

export const seoPages = [
  page('/', '', 'FutureTech Africa builds websites, mobile apps, business systems, payment tools and AI automation for organisations in Uganda and Kenya.'),
  page('/solutions', 'Software Solutions for African Businesses', 'Fintech and payments, business systems, AI and automation, and software engineering for organisations in Uganda and Kenya.'),
  ...allPillars.map((pillar) => page(`/solutions/${pillar.id}`, pillar.name, `${pillar.summary} ${pillar.description}`)),
  page('/consultancy', 'Business & Technology Consultancy', 'IT strategy, digital transformation, cybersecurity, data analytics and ICT training for organisations in Uganda and Kenya.'),
  page('/products', 'Our Products', 'MyDuka point of sale, Payro bill splitting, CheckinHQ bookings and PropTrack property management: products in beta and in development.'),
  ...products.map((product) => page(`/products/${product.id}`, `${product.name}: ${product.category}`, `${product.positioning} For: ${product.audience}`)),
  page('/work', 'Our Work', 'Research-based case studies, product walkthroughs, demonstration websites and concepts from FutureTech Africa.'),
  ...industryCaseStudies.map((study) => page(`/work/case-studies/${study.id}`, `${study.title} (${caseStudyLabel})`, study.summary)),
  page('/work/voicebridge', 'VoiceBridge AI Receptionist Demo', 'Try VoiceBridge AI: an interactive AI voice receptionist that answers enquiries, collects details and prepares appointment requests.'),
  page('/work/bookease', 'BookEase Salon Booking System (Concept)', 'BookEase is a proposed booking and business management platform for salons, barbershops, spas and studios. Try the interactive demo.'),
  page('/pricing', 'Website, App & Software Prices in Uganda and Kenya', 'Indicative UGX and KES prices for websites, e-commerce, business systems, point of sale, payments, automation and SEO.'),
  ...marketList.map((market) => page(market.path, `Software & Website Development in ${market.name}`, `${market.headline} See indicative prices in ${market.currency} and talk to our ${market.name} team on WhatsApp.`)),
  page('/about', 'About Us', 'Why FutureTech Africa started, and how we work with businesses and institutions.'),
  page('/team', 'Our Team', 'The people and roles behind FutureTech Africa.'),
  page('/opportunities', 'Opportunities', 'Send FutureTech Africa a partnership, collaboration or internship enquiry.'),
  page('/contact', 'Contact Us for a Quote', 'Request a quote or book a discovery call with FutureTech Africa in Uganda or Kenya, by form, email or WhatsApp.'),
  page('/privacy', 'Privacy', 'What information the FutureTech Africa website uses, and why.'),
  // Can be opened and shared, but kept out of search results.
  page('/work/bookease/demo', 'BookEase Interactive Demo', 'Try the BookEase concept as a customer, a business owner and an employee. Sample data only.', { isHidden: true }),
];

// Earlier addresses that show the same page as a newer one.
const aliases = { '/projects': '/solutions', '/portfolio': '/work' };

/** Details for an address. An unknown address shows the home page, so it gets the home page's details. */
export const seoFor = (pathname) => {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path.startsWith('/work/bookease/demo')) return seoPages.find((entry) => entry.isHidden);
  return seoPages.find((entry) => entry.path === (aliases[path] || path)) || seoPages[0];
};
