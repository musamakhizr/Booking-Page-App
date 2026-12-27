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
