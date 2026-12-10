// One shared diary for the customer, owner and employee views. Kept in this browser only.
import { useSyncExternalStore } from 'react';
import { dateKey, seedData, STATUSES } from './data.js';
import { clock, employeeOf, isFree, isFull, planMoves, serviceOf } from './schedule.js';

const KEY = 'bookease-demo-v1';

const load = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY));
    // A diary seeded on another day would show stale "today" figures.
    if (saved?.seededOn === dateKey(new Date()) && Array.isArray(saved.appointments)) return saved;
  } catch {
    // Nothing usable saved.
  }
  return seedData();
};

let state = null;
const listeners = new Set();
const current = () => {
  state ??= load();
  return state;
};

const commit = (next) => {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be refused; the demo still works until reload.
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useDiary = () => useSyncExternalStore(subscribe, current);

export const customerOf = (diary, id) => diary.customers.find((entry) => entry.id === id);

const note = (diary, text) => [{ id: `${Date.now()}-${diary.activity.length}`, at: Date.now(), text }, ...diary.activity].slice(0, 20);

/** Adds a booking. Returns the appointment, or null if the time has just been taken. */
export const addBooking = ({ serviceId, employeeId, date, start, name, phone, email = '', payment = 'At the studio', status = 'confirmed' }) => {
  const diary = current();
  const service = serviceOf(serviceId);
  if (!service || !isFree(diary.appointments, { employeeId, date, start, duration: service.duration })) return null;
  if (isFull(diary.appointments, { employeeId, date, limit: diary.limits?.[employeeId] })) return null;

  const known = diary.customers.find((entry) => entry.phone.replace(/\D/g, '') === phone.replace(/\D/g, '') && entry.name.toLowerCase() === name.trim().toLowerCase());
  const customer = known || { id: `c${Date.now()}`, name: name.trim(), phone: phone.trim(), email: email.trim() };
  const appointment = { id: `a${Date.now()}`, customerId: customer.id, serviceId, employeeId, date, start, duration: service.duration, price: service.price, status, payment, isNew: true };

  commit({
    ...diary,
    customers: known ? diary.customers : [customer, ...diary.customers],
    appointments: [...diary.appointments, appointment],
    activity: note(diary, `${customer.name} booked ${service.name} with ${employeeOf(employeeId).name} at ${clock(start)}`),
  });
  return appointment;
};

/** Changes a status. Returns false if bringing an appointment back would double-book. */
export const setStatus = (id, status) => {
  const diary = current();
  const appointment = diary.appointments.find((entry) => entry.id === id);
  if (!appointment || !STATUSES[status]) return false;
  const reviving = ['cancelled', 'no-show'].includes(appointment.status) && !['cancelled', 'no-show'].includes(status);
  if (reviving && !isFree(diary.appointments, { ...appointment, ignoreId: id })) return false;

  commit({
    ...diary,
    appointments: diary.appointments.map((entry) => (entry.id === id ? { ...entry, status } : entry)),
    activity: note(diary, `${customerOf(diary, appointment.customerId).name}: ${serviceOf(appointment.serviceId).name} marked ${STATUSES[status].label.toLowerCase()}`),
  });
  return true;
};

export const setLimit = (employeeId, limit) => {
  const diary = current();
  commit({
    ...diary,
    limits: { ...diary.limits, [employeeId]: limit },
    activity: note(diary, `${employeeOf(employeeId).name}: ${limit ? `limit set to ${limit} bookings a day` : 'daily limit removed'}`),
  });
};

/** Moves the bookings over the daily limit to later days. Returns how many moved. */
export const moveExtra = (employeeId) => {
  const diary = current();
  const now = new Date();
  const moves = planMoves(diary.appointments, { employeeId, limit: diary.limits?.[employeeId], today: dateKey(now), now: now.getHours() * 60 + now.getMinutes() });
  if (!moves.length) return 0;
  const byId = new Map(moves.map((move) => [move.id, move]));
  commit({
    ...diary,
    appointments: diary.appointments.map((entry) => (byId.has(entry.id) ? { ...entry, ...byId.get(entry.id), movedFrom: entry.date } : entry)),
    activity: note(diary, `${moves.length} of ${employeeOf(employeeId).name}’s bookings moved to other days`),
  });
  return moves.length;
};

export const resetDemo = () => commit(seedData());
