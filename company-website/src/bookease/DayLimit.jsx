import { useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { dateKey } from './data';
import { planMoves } from './schedule';
import { moveExtra, setLimit, useDiary } from './store';
import { input, primaryButton } from './ui';

/** The most appointments one person takes in a day. Set by them or by the owner. */
const DayLimit = ({ person }) => {
  const diary = useDiary();
  const [moved, setMoved] = useState(0);
  const now = new Date();
  const limit = diary.limits?.[person.id] || 0;
  const extra = planMoves(diary.appointments, { employeeId: person.id, limit, today: dateKey(now), now: now.getHours() * 60 + now.getMinutes() }).length;

  return (
    <div className="text-left text-sm">
      <label className="block font-semibold">Most bookings per day
        <select value={limit} onChange={(event) => { setMoved(0); setLimit(person.id, Number(event.target.value)); }} className={input}>
          <option value={0}>No limit</option>
          {[1, 2, 3, 4, 5, 6, 8, 10].map((count) => <option key={count} value={count}>{count}</option>)}
        </select>
      </label>
      {limit > 0 && <p className="mt-2 text-xs text-be-smoke">Once a day has {limit}, customers are offered other days.</p>}
      {extra > 0 && (
        <>
          <p className="mt-3">{extra} booking{extra === 1 ? ' is' : 's are'} over this limit.</p>
          <button type="button" onClick={() => setMoved(moveExtra(person.id))} className={`${primaryButton} mt-2 w-full`}>
            <CalendarClock aria-hidden="true" className="h-4 w-4" />Move to other days
          </button>
        </>
      )}
      {moved > 0 && <p role="status" className="mt-2 font-semibold text-be-rose">Moved {moved} booking{moved === 1 ? '' : 's'}. In a real system the customers would be told.</p>}
    </div>
  );
};

export default DayLimit;
