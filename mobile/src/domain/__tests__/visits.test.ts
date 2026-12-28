import { dayWords, longDay, readVisits, splitVisits, visitId, visitMessage, type Visit } from '../visits';

const visit = (date: string, time = '15:00'): Visit => ({ salon: 'Zara’s Salon', service: 'Haircut', price: 1500, date, time, name: 'Ayesha' });
const TODAY = '2027-01-05';

test('the next visit comes first, and of the old ones the latest', () => {
  const { next, earlier } = splitVisits([visit('2027-01-07'), visit('2026-12-01'), visit(TODAY, '18:00'), visit(TODAY, '11:00'), visit('2026-12-20')], TODAY);
  expect(next.map(visitId)).toEqual(['2027-01-05-1100', '2027-01-05-1800', '2027-01-07-1500']);
  expect(earlier.map(visitId)).toEqual(['2026-12-20-1500', '2026-12-01-1500']);
});

test('names the day the way people do', () => {
  expect(dayWords(TODAY, TODAY)).toBe('Today');
  expect(dayWords('2027-01-06', TODAY)).toBe('Tomorrow');
  expect(longDay('2027-01-06', TODAY)).toBe('Wednesday, 6 Jan');
  expect(dayWords('2027-01-08', TODAY)).toBe('Friday, 8 Jan');
  expect(dayWords('2026-12-20', TODAY)).toBe('Sunday, 20 Dec 2026');
});

test('the message has everything a person needs to know', () => {
  expect(visitMessage(visit('2027-01-06'))).toBe('Haircut at Zara’s Salon\nWednesday, 6 Jan 2027, 3:00\nRs 1,500, booked for Ayesha');
});

test('reads what was saved, and is not broken by anything else', () => {
  expect(readVisits(JSON.stringify([visit(TODAY)]))).toEqual([visit(TODAY)]);
  for (const text of [null, '', '{', '{}', 'null', '[1, null, {"salon": "x"}]']) expect(readVisits(text)).toEqual([]);
});
