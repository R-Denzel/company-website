// Pure calculations over the demo diary: times, free slots and dashboard figures.
import { addDays, employees, services, studio } from './data.js';

export const money = (value) => `UGX ${value.toLocaleString('en-US')}`;
export const clock = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
export const longDate = (key, options = { weekday: 'long', day: 'numeric', month: 'long' }) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Intl.DateTimeFormat('en-GB', options).format(new Date(year, month - 1, day));
};

export const serviceOf = (id) => services.find((entry) => entry.id === id);
export const employeeOf = (id) => employees.find((entry) => entry.id === id);

/** Cancelled and missed appointments give their time back. */
const holdsTime = (appointment) => !['cancelled', 'no-show'].includes(appointment.status);

export const isFree = (appointments, { employeeId, date, start, duration, ignoreId }) => !appointments.some((other) => (
  other.id !== ignoreId && other.employeeId === employeeId && other.date === date && holdsTime(other)
  && start < other.start + other.duration && other.start < start + duration
));

/** Half-hour start times at which this person can fit the whole service. */
export const freeSlots = (appointments, { employeeId, date, duration, today, now }) => {
  const slots = [];
  for (let start = studio.open; start + duration <= studio.close; start += 30) {
    if (date < today || (date === today && start <= now)) continue;
    if (isFree(appointments, { employeeId, date, start, duration })) slots.push(start);
  }
  return slots;
};

export const byTime = (a, b) => (a.date === b.date ? a.start - b.start : a.date < b.date ? -1 : 1);

const earned = (list) => list.filter((entry) => entry.status === 'completed').reduce((sum, entry) => sum + entry.price, 0);

/** Every number on the business dashboard comes from here. */
export const summarise = ({ appointments, customers }, today) => {
  const todays = appointments.filter((entry) => entry.date === today && entry.status !== 'cancelled').sort(byTime);
  const lastDays = (count) => {
    const from = addDays(today, -(count - 1));
    return appointments.filter((entry) => entry.date >= from && entry.date <= today);
  };
  const month = lastDays(30);
  const visits = appointments.filter((entry) => entry.status === 'completed').reduce((map, entry) => map.set(entry.customerId, (map.get(entry.customerId) || 0) + 1), new Map());

  return {
    todays,
    revenueToday: earned(todays),
    revenueWeek: earned(lastDays(7)),
    revenueMonth: earned(month),
    upcoming: appointments.filter((entry) => entry.date > today && ['confirmed', 'pending'].includes(entry.status)).sort(byTime),
    completedToday: todays.filter((entry) => entry.status === 'completed').length,
    pending: appointments.filter((entry) => entry.date >= today && entry.status === 'pending').length,
    customers: customers.length,
    returning: [...visits.values()].filter((count) => count > 1).length,
    popular: services
      .map((service) => ({ ...service, count: month.filter((entry) => entry.serviceId === service.id && holdsTime(entry)).length }))
      .sort((a, b) => b.count - a.count),
    daily: Array.from({ length: 14 }, (unused, index) => {
      const date = addDays(today, index - 13);
      return { date, value: earned(appointments.filter((entry) => entry.date === date)) };
    }),
    team: employees.map((employee) => {
      const own = todays.filter((entry) => entry.employeeId === employee.id);
      return { ...employee, today: own.length, done: own.filter((entry) => entry.status === 'completed').length, revenueMonth: earned(month.filter((entry) => entry.employeeId === employee.id)) };
    }),
  };
};
