import { useState } from 'react';
import { Mail, Phone } from 'lucide-react';
import { STATUSES } from './data';
import { clock, employeeOf, longDate, money, serviceOf } from './schedule';
import { customerOf, setStatus, useDiary } from './store';
import { Avatar, input, Modal, primaryButton, StatusPill } from './ui';

/** The next thing an employee does with an appointment, by its current status. */
const NEXT = {
  pending: ['arrived', 'Mark as arrived'],
  confirmed: ['arrived', 'Mark as arrived'],
  arrived: ['in-progress', 'Start service'],
  'in-progress': ['completed', 'Complete service'],
};

/** One appointment, opened from a calendar or a list. Owners can set any status. */
const AppointmentDetails = ({ id, role, onClose }) => {
  const diary = useDiary();
  const [error, setError] = useState('');
  const appointment = diary.appointments.find((entry) => entry.id === id);
  if (!appointment) return null;
  const customer = customerOf(diary, appointment.customerId);
  const service = serviceOf(appointment.serviceId);
  const visits = diary.appointments.filter((entry) => entry.customerId === customer.id && entry.status === 'completed').length;
  const next = NEXT[appointment.status];

  const change = (status) => setError(setStatus(appointment.id, status) ? '' : 'That time now belongs to another booking, so this one can’t be restored.');

  return (
    <Modal title="Appointment" onClose={onClose}>
      <div className="flex items-center gap-3">
        <Avatar name={customer.name} className="h-12 w-12 text-base" />
        <div className="min-w-0">
          <p className="font-semibold">{customer.name}</p>
          <p className="text-sm text-be-smoke">{visits} completed visit{visits === 1 ? '' : 's'}</p>
        </div>
        <span className="ml-auto"><StatusPill status={appointment.status} /></span>
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm"><Phone aria-hidden="true" className="h-4 w-4 text-be-rose" />{customer.phone}</p>
      {customer.email && <p className="mt-1 flex items-center gap-2 text-sm"><Mail aria-hidden="true" className="h-4 w-4 text-be-rose" />{customer.email}</p>}
      <dl className="mt-4 divide-y divide-be-line rounded-2xl bg-paper px-4 text-sm">
        {[['Service', `${service.name} (${service.duration} min)`], ['With', employeeOf(appointment.employeeId).name], ['When', `${longDate(appointment.date)}, ${clock(appointment.start)} to ${clock(appointment.start + appointment.duration)}`], ['Price', money(appointment.price)], ...(appointment.movedFrom ? [['Moved from', longDate(appointment.movedFrom)]] : []), ['Payment', appointment.status === 'completed' ? 'Paid (simulated)' : `Due: ${appointment.payment}`]].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2.5"><dt className="text-be-smoke">{label}</dt><dd className="text-right font-semibold">{value}</dd></div>
        ))}
      </dl>
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-be-rose">{error}</p>}
      {role === 'owner' ? (
        <label className="mt-4 block text-sm font-semibold">Status
          <select value={appointment.status} onChange={(event) => change(event.target.value)} className={input}>
            {Object.entries(STATUSES).map(([value, entry]) => <option key={value} value={value}>{entry.label}</option>)}
          </select>
        </label>
      ) : next && (
        <button type="button" onClick={() => change(next[0])} className={`${primaryButton} mt-4 w-full`}>{next[1]}</button>
      )}
    </Modal>
  );
};

export default AppointmentDetails;
