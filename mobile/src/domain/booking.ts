export type Service = { id: number; name: string; price: number };

/** `time` is the clock at the salon, from "11:00" to "19:00". */
export type Slot = { time: string; free: boolean };

/** `date` is a calendar day such as "2027-01-05". */
export type Day = { date: string; slots: Slot[] };

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "15:00" becomes "3:00", the way people say it. The salon is never open at 3 in the night. */
export function displayTime(time: string): string {
  const [hours = '', minutes = ''] = time.split(':');
  return `${((Number(hours) + 11) % 12) + 1}:${minutes}`;
}

/** Counts in UTC on purpose: the day of the salon must not move with the time zone of the phone. */
export function weekday(date: string): string {
  return WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()]!;
}

export function dayOfMonth(date: string): number {
  return Number(date.slice(8));
}

export function hasFreeSlot(day: Day): boolean {
  return day.slots.some((slot) => slot.free);
}

/** True when the time can still be chosen in the newest answer of the server. */
export function isFree(days: Day[], date: string, time: string): boolean {
  return days.find((day) => day.date === date)?.slots.find((slot) => slot.time === time)?.free ?? false;
}

export function freeTimes(day: Day): number {
  return day.slots.filter((slot) => slot.free).length;
}

type PartOfDay = { title: string; slots: Slot[] };

/** The times in the groups people think in. Empty groups are left out. */
export function partsOfDay(slots: Slot[]): PartOfDay[] {
  const from = (first: string, before: string) => slots.filter(({ time }) => time >= first && time < before);
  return [
    { title: 'Morning', slots: from('00:00', '12:00') },
    { title: 'Afternoon', slots: from('12:00', '17:00') },
    { title: 'Evening', slots: from('17:00', '24:00') },
  ].filter((part) => part.slots.length > 0);
}
