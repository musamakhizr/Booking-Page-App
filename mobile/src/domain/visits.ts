import { dayTitle, shiftDays, type Day } from '../kit/logic/calendar';
import { displayTime, weekday } from './booking';
import { formatRupees } from './money';

/** A confirmed booking, as this phone remembers it. */
export type Visit = { salon: string; service: string; price: number; date: Day; time: string; name: string };

/** The salon has one chair, so day and time are enough to name a visit. */
export function visitId(visit: Pick<Visit, 'date' | 'time'>): string {
  return `${visit.date}-${visit.time.replace(':', '')}`;
}

export function splitVisits(visits: Visit[], today: Day): { next: Visit[]; earlier: Visit[] } {
  const sorted = [...visits].sort((a, b) => visitId(a).localeCompare(visitId(b)));
  return { next: sorted.filter(({ date }) => date >= today), earlier: sorted.filter(({ date }) => date < today).reverse() };
}

/** "Wednesday, 6 Jan". The year is only said when it is another one. */
export function longDay(date: Day, today: Day): string {
  const day = date.slice(0, 4) === today.slice(0, 4) ? dayTitle(date).slice(0, -5) : dayTitle(date);
  return `${weekday(date)}, ${day}`;
}

/** "Tomorrow", or "Wednesday, 6 Jan". */
export function dayWords(date: Day, today: Day): string {
  if (date === today) return 'Today';
  if (date === shiftDays(today, 1)) return 'Tomorrow';
  return longDay(date, today);
}

/** The details for a friend, or for a chat with oneself. */
export function visitMessage({ salon, service, price, date, time, name }: Visit): string {
  return `${service} at ${salon}\n${weekday(date)}, ${dayTitle(date)}, ${displayTime(time)}\n${formatRupees(price)}, booked for ${name}`;
}

/** Anything that is not a list of visits counts as an empty one. */
export function readVisits(text: string | null): Visit[] {
  try {
    const list: unknown = JSON.parse(text ?? '[]');
    return Array.isArray(list) ? list.filter(isVisit) : [];
  } catch {
    return [];
  }
}

function isVisit(value: unknown): value is Visit {
  if (typeof value !== 'object' || value === null) return false;
  const visit = value as Record<string, unknown>;
  return ['salon', 'service', 'date', 'time', 'name'].every((key) => typeof visit[key] === 'string') && typeof visit.price === 'number';
}
