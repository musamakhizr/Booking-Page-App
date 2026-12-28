import { dayOfMonth, displayTime, freeTimes, hasFreeSlot, isFree, partsOfDay, weekday, type Day } from '../booking';

test.each([
  ['11:00', '11:00'],
  ['12:00', '12:00'],
  ['13:00', '1:00'],
  ['19:00', '7:00'],
])('the time %s is shown as %s', (time, shown) => {
  expect(displayTime(time)).toBe(shown);
});

test('names the day of the date, whatever the time zone of the phone', () => {
  expect(weekday('2027-01-05')).toBe('Tuesday');
  expect(weekday('2027-01-10')).toBe('Sunday');
  expect(dayOfMonth('2027-01-05')).toBe(5);
});

const days: Day[] = [
  { date: '2027-01-05', slots: [{ time: '11:00', free: false }, { time: '12:00', free: true }] },
  { date: '2027-01-06', slots: [{ time: '11:00', free: false }] },
];

test('knows which times are free', () => {
  expect(isFree(days, '2027-01-05', '12:00')).toBe(true);
  expect(isFree(days, '2027-01-05', '11:00')).toBe(false);
  expect(isFree(days, '2027-01-09', '11:00')).toBe(false);
  expect(days.map(hasFreeSlot)).toEqual([true, false]);
});

test('counts the free times and puts them in groups', () => {
  expect(days.map(freeTimes)).toEqual([1, 0]);
  const slots = ['11:00', '12:00', '16:00', '17:00'].map((time) => ({ time, free: true }));
  expect(partsOfDay(slots).map((part) => [part.title, part.slots.map(({ time }) => time)])).toEqual([
    ['Morning', ['11:00']],
    ['Afternoon', ['12:00', '16:00']],
    ['Evening', ['17:00']],
  ]);
  expect(partsOfDay(slots.slice(3)).map(({ title }) => title)).toEqual(['Evening']);
});
