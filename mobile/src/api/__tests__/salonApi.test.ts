import { book, loadSalon } from '../salonApi';

const booking = { serviceId: 1, date: '2027-01-06', time: '15:00', customerName: 'Ayesha' };

function serverAnswers(status: number, body: unknown) {
  const fetchMock = jest.fn(async (_url: string, _options: RequestInit) => ({ ok: status < 400, status, json: async () => body }));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = 'https://salon.example/';
});

test('sends the booking in the words of the server', async () => {
  const fetchMock = serverAnswers(201, { data: {} });
  await expect(book(booking)).resolves.toEqual({ status: 'booked' });
  const [url, options] = fetchMock.mock.calls[0]!;
  expect(url).toBe('https://salon.example/api/bookings');
  expect(JSON.parse(String(options.body))).toEqual({ service_id: 1, date: '2027-01-06', time: '15:00', customer_name: 'Ayesha' });
});

test('knows the difference between taken, refused and too many', async () => {
  serverAnswers(409, { message: 'Someone was faster.' });
  await expect(book(booking)).resolves.toEqual({ status: 'taken', message: 'Someone was faster.' });
  serverAnswers(422, { message: 'The date is wrong.' });
  await expect(book(booking)).resolves.toEqual({ status: 'refused', message: 'The date is wrong.' });
  serverAnswers(429, {});
  await expect(book(booking)).resolves.toMatchObject({ status: 'refused' });
});

test('a broken server is an error, never a booking', async () => {
  serverAnswers(500, {});
  await expect(book(booking)).rejects.toThrow('500');
  await expect(loadSalon()).rejects.toThrow('500');
});
