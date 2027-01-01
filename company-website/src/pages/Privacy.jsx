import { useState } from 'react';
import Button from '../components/Button';
import PageIntro from '../components/PageIntro';
import usePageMotion from '../hooks/usePageMotion';
import useSeo from '../hooks/useSeo';
import { analyticsChoice, chooseAnalytics, isMeasured } from '../lib/analytics';

const EMAIL = 'futuretechafrica1.0@gmail.com';

const sections = [
  ['When you send an enquiry', 'The contact form sends us what you type: your name, email address, message and any other details you add. It reaches our email inbox through a service called EmailJS. We use it only to respond to your enquiry.'],
  ['When you use WhatsApp', 'WhatsApp links open WhatsApp with a message you can edit. Nothing is sent until you press send there. WhatsApp’s own privacy policy applies.'],
  ['When you talk to Danielle or VoiceBridge', 'Danielle answers from inside your browser and we do not receive your chat unless you choose to send it to our team. If you use the microphone, your browser turns your speech into text, and some browsers use their maker’s online service to do that. On some versions of this site, VoiceBridge can send the conversation to an AI service to write its replies.'],
  ['What is kept in your browser', 'Your country choice, your business size, your answer about statistics, and anything you enter in our demonstration apps are kept in your own browser. You can clear them in your browser’s settings.'],
  ['Visitor statistics and adverts', 'With your permission, Google Analytics uses cookies to tell us which pages are visited, roughly where visitors are, how they found us and whether an advert led to an enquiry. We do not send it your name, contact details or message, and we do not use it to show you personalised adverts. It does not load if you say no.'],
  ['Services that load with the site', 'Fonts come from Google Fonts, so your browser contacts Google when a page opens. Our hosting provider may keep standard technical logs, such as IP addresses.'],
];

const Privacy = () => {
  const motion = usePageMotion();
  const [choice, setChoice] = useState(analyticsChoice);
  useSeo();

  const change = () => {
    const next = choice === 'granted' ? 'denied' : 'granted';
    chooseAnalytics(next);
    setChoice(next);
  };

  return (
    <div ref={motion}>
      <PageIntro title="Privacy.">What information this website uses, and why.</PageIntro>
      <section className="shell section">
        <div className="max-w-3xl">
          {sections.map(([title, text]) => (
            <div key={title} className="border-b border-line py-8 first:pt-0">
              <h2 className="text-subheading">{title}</h2>
              <p className="mt-3 leading-7 text-muted">{text}</p>
            </div>
          ))}
          {isMeasured && (
            <div className="border-b border-line py-8">
              <h2 className="text-subheading">Your choice about statistics</h2>
              <p className="mt-3 text-muted" role="status">Google Analytics is {choice === 'granted' ? 'on' : 'off'} in this browser.</p>
              <Button variant="secondary" arrow={false} className="mt-5" onClick={change}>{choice === 'granted' ? 'Turn it off' : 'Turn it on'}</Button>
            </div>
          )}
          <div className="py-8">
            <h2 className="text-subheading">Your information, your say</h2>
            <p className="mt-3 leading-7 text-muted">
              Email <a href={`mailto:${EMAIL}`} className="font-medium text-brand-deep underline">{EMAIL}</a> to see, correct or delete the information you sent us.
            </p>
            <p className="mt-6 text-sm text-muted">Last updated 30 December 2026.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Privacy;
