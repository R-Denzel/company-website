import { useState } from 'react';
import { ArrowLeft, BriefcaseBusiness, CalendarHeart, RotateCcw, UserRound } from 'lucide-react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import useSeo from '../hooks/useSeo';
import Business from './Business';
import Customer from './Customer';
import Employee from './Employee';
import Mark from './Mark';
import { resetDemo } from './store';
import { Modal, primaryButton, quietButton } from './ui';

const ROLES = [
  ['/work/bookease/demo', 'Customer', CalendarHeart, 'You are a client booking at The Glow Studio.'],
  ['/work/bookease/demo/business', 'Business', BriefcaseBusiness, 'You are the owner of The Glow Studio.'],
  ['/work/bookease/demo/employee', 'Employee', UserRound, 'You are a team member managing your day.'],
];

const Frame = ({ role, children, version }) => (
  <>
    <p className="mb-4 text-sm text-be-smoke"><span className="font-semibold text-be-charcoal">{ROLES[role][3]}</span> All three views share the same diary.</p>
    {/* A reset starts each view again from scratch. */}
    <div key={version}>{children}</div>
  </>
);

/** The interactive BookEase demonstration, full screen with its own navigation. */
const DemoApp = () => {
  const [confirming, setConfirming] = useState(false);
  const [version, setVersion] = useState(0);
  useSeo('BookEase interactive demo', 'Try the BookEase concept as a customer, a business owner and an employee. Sample data only.');
  const view = (role, element) => <Frame role={role} version={version}>{element}</Frame>;

  return (
    <div className="min-h-screen bg-be-cream text-be-charcoal">
      <header className="sticky top-0 z-30 border-b border-be-line bg-be-cream/95 backdrop-blur">
        <div className="shell flex flex-wrap items-center gap-x-3 gap-y-2 py-3 sm:gap-x-4">
          <Link to="/work/bookease" aria-label="Leave the demo, back to the BookEase overview" className="grid h-10 w-10 place-items-center rounded-full border border-be-line bg-paper hover:border-be-charcoal">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Mark />
          <span className="rounded-full bg-be-charcoal px-2.5 py-1 text-xs font-bold tracking-widest text-paper">DEMO</span>
          <button type="button" onClick={() => setConfirming(true)} aria-label="Reset demo" className="ml-auto inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-full border border-be-line bg-paper px-0 text-sm sm:px-4 font-semibold hover:border-be-charcoal lg:order-last lg:ml-0">
            <RotateCcw aria-hidden="true" className="h-4 w-4" /><span className="hidden sm:inline">Reset demo</span>
          </button>
          <nav aria-label="Demo roles" className="flex w-full rounded-full border border-be-line bg-paper p-1 lg:ml-auto lg:w-auto">
            {ROLES.map(([to, label, icon]) => {
              const Icon = icon;
              return (
              <NavLink key={to} to={to} end className={({ isActive }) => `flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold sm:px-5 ${isActive ? 'bg-be-charcoal text-paper' : 'hover:bg-be-blush'}`}>
                <Icon aria-hidden="true" className="h-4 w-4" />{label}
              </NavLink>
              );
            })}
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="shell py-6">
        <Routes>
          <Route index element={view(0, <Customer />)} />
          <Route path="business" element={view(1, <Business />)} />
          <Route path="employee" element={view(2, <Employee />)} />
          <Route path="*" element={view(0, <Customer />)} />
        </Routes>
        <p className="mt-8 text-center text-xs text-be-smoke">
          BookEase is a product concept by FutureTech Africa. The Glow Studio, its people and bookings are invented. No real appointments, payments, SMS, WhatsApp or email.
        </p>
      </main>

      {confirming && (
        <Modal title="Reset the demo?" onClose={() => setConfirming(false)}>
          <p className="text-sm">This removes your demo bookings and status changes and restores the sample diary.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={primaryButton} onClick={() => { resetDemo(); setVersion(version + 1); setConfirming(false); }}>Reset demo</button>
            <button type="button" className={quietButton} onClick={() => setConfirming(false)}>Keep my changes</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default DemoApp;
