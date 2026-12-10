// BookEase demonstration data. The Glow Studio, its team and its customers are invented.

const photo = (id, credit, alt) => ({ id, credit, alt, src: (width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=75` });

export const photos = {
  hair: photo('photo-1761839256791-6a93f89fb8b0', 'Land O’Lakes, Inc.', 'A hair stylist smiling with a client in the salon chair'),
  nails: photo('photo-1632345031435-8727f6897d53', 'Giorgio Trovato', 'A nail technician working on a client’s manicure'),
  makeup: photo('photo-1657563920440-0ac6d8932f20', 'Bright Eliya', 'A woman having her hair and makeup done'),
  barber: photo('photo-1567894340315-735d7c361db0', 'Obi', 'A barber shaping a client’s haircut'),
  spa: photo('photo-1609535895148-cf9f5c446290', 'Vladimir Yelizarov', 'A woman relaxing in a spa robe with a cup'),
  studio: photo('photo-1736069997029-b639ab8d33e2', 'Hector Reyes', 'A photographer holding a camera in a studio'),
  interior: photo('photo-1774660810725-fb04e002003d', 'Alexander Mass', 'A bright salon with a stylist at work'),
  closeup: photo('photo-1637851362556-46d07c374023', 'Reece van der Merwe', 'A woman showing a red manicure'),
};

export const studio = {
  name: 'The Glow Studio',
  line: 'A premium beauty and nail studio',
  about: 'Manicures, pedicures and nail artistry in a calm, welcoming space.',
  location: 'Kampala (fictional address)',
  open: 9 * 60,
  close: 18 * 60,
};

export const services = [
  { id: 'manicure', name: 'Basic manicure', price: 25000, duration: 30, blurb: 'Shape, cuticle care and polish.' },
  { id: 'gel', name: 'Gel polish', price: 40000, duration: 45, blurb: 'Long-wearing gel colour with a high shine.' },
  { id: 'acrylic', name: 'Acrylic extensions', price: 80000, duration: 90, blurb: 'Full set, shaped and finished.' },
  { id: 'pedicure', name: 'Pedicure', price: 35000, duration: 45, blurb: 'Soak, exfoliation, nail care and polish.' },
  { id: 'art', name: 'Nail art', price: 20000, duration: 30, blurb: 'Hand-painted detail on top of your set.' },
];

export const employees = [
  { id: 'sarah', name: 'Sarah', role: 'Senior Nail Technician', services: ['manicure', 'gel', 'acrylic', 'pedicure', 'art'], bio: 'Leads the nail bar and specialises in extensions.' },
  { id: 'michelle', name: 'Michelle', role: 'Nail Artist', services: ['manicure', 'gel', 'acrylic', 'art'], bio: 'Hand-painted designs and detailed finishes.' },
  { id: 'grace', name: 'Grace', role: 'Beauty Specialist', services: ['manicure', 'gel', 'pedicure'], bio: 'Pedicures and relaxed, careful care.' },
];

const FIRST_NAMES = ['Aisha', 'Brenda', 'Cynthia', 'Diana', 'Esther', 'Faith', 'Gloria', 'Hope', 'Irene', 'Joan', 'Karen', 'Linda', 'Mercy', 'Naomi', 'Olivia', 'Patricia', 'Rita', 'Sandra', 'Tracy', 'Vivian', 'Winnie', 'Zahra', 'Phiona', 'Doreen'];
const LAST_NAMES = ['Nakato', 'Achieng', 'Namubiru', 'Wanjiru', 'Atim', 'Kemigisha', 'Nambi', 'Otieno', 'Akello', 'Mutoni', 'Nansubuga', 'Wairimu'];

export const STATUSES = {
  pending: { label: 'Pending', tone: 'bg-amber-100 text-amber-900' },
  confirmed: { label: 'Confirmed', tone: 'bg-sky-100 text-sky-900' },
  arrived: { label: 'Arrived', tone: 'bg-violet-100 text-violet-900' },
  'in-progress': { label: 'In progress', tone: 'bg-brand-deep text-paper' },
  completed: { label: 'Completed', tone: 'bg-emerald-100 text-emerald-900' },
  'no-show': { label: 'No-show', tone: 'bg-stone-200 text-stone-700' },
  cancelled: { label: 'Cancelled', tone: 'bg-stone-200 text-stone-700' },
};

/** A repeatable pseudo-random sequence, so the sample diary looks the same all day. */
const sequence = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

export const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const addDays = (key, count) => {
  const [year, month, day] = key.split('-').map(Number);
  return dateKey(new Date(year, month - 1, day + count));
};

/** The sample diary around today: five weeks back and three weeks ahead. */
export const seedData = (now = new Date()) => {
  const random = sequence(4217);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const today = dateKey(now);
  const minutes = now.getHours() * 60 + now.getMinutes();

  const customers = FIRST_NAMES.map((first, index) => ({
    id: `c${index + 1}`,
    name: `${first} ${LAST_NAMES[index % LAST_NAMES.length]}`,
    // Deliberately not dialable.
    phone: `+256 700 000 ${String(100 + index)}`,
    email: `${first.toLowerCase()}@example.com`,
  }));

  const appointments = [];
  for (let offset = -35; offset <= 21; offset += 1) {
    const date = addDays(today, offset);
    employees.forEach((employee) => {
      // Fewer bookings further ahead, as in a real diary.
      let time = studio.open + (random() < 0.5 ? 0 : 60);
      const target = offset <= 0 ? 2 + Math.floor(random() * 3) : Math.floor(random() * (offset < 7 ? 3 : 2));
      for (let count = 0; count < target; count += 1) {
        const serviceId = pick(employee.services);
        const service = services.find((entry) => entry.id === serviceId);
        if (time + service.duration > studio.close) break;
        let status;
        if (offset < 0) status = random() < 0.9 ? 'completed' : pick(['cancelled', 'no-show']);
        else if (offset === 0 && time + service.duration <= minutes) status = 'completed';
        else if (offset === 0 && time <= minutes) status = 'in-progress';
        else status = random() < 0.75 ? 'confirmed' : 'pending';
        appointments.push({ id: `a${appointments.length + 1}`, customerId: pick(customers).id, serviceId: service.id, employeeId: employee.id, date, start: time, duration: service.duration, price: service.price, status, payment: 'At the studio' });
        time += service.duration + 30 * (1 + Math.floor(random() * 3));
        time = Math.ceil(time / 30) * 30;
      }
    });
  }

  return { seededOn: today, customers, appointments, activity: [] };
};
