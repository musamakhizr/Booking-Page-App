import type { Day, Service } from '../domain/booking';
import { serverAddress } from './serverAddress';

const TIMEOUT_MS = 10_000;

export type SalonInfo = { salon: string; services: Service[]; days: Day[] };
export type NewBooking = { serviceId: number; date: string; time: string; customerName: string };

export type BookingResult =
  | { status: 'booked' }
  /** Someone else was faster. */
  | { status: 'taken'; message: string }
  /** The server did not accept the booking, for example too many in one minute. */
  | { status: 'refused'; message: string };

type Request = { method: 'GET' } | { method: 'POST'; body: object };

/** Fails when the server cannot be reached or does not answer in time. */
async function send(path: string, request: Request): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(`${serverAddress()}/api${path}`, {
      method: request.method,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: request.method === 'POST' ? JSON.stringify(request.body) : undefined,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function read<T>(path: string): Promise<T> {
  const response = await send(path, { method: 'GET' });
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return ((await response.json()) as { data: T }).data;
}

export async function loadSalon(): Promise<SalonInfo> {
  const [services, availability] = await Promise.all([
    read<Service[]>('/services'),
    read<{ salon: string; days: Day[] }>('/availability'),
  ]);
  return { services, ...availability };
}

export async function book(booking: NewBooking): Promise<BookingResult> {
  const response = await send('/bookings', {
    method: 'POST',
    body: {
      service_id: booking.serviceId,
      date: booking.date,
      time: booking.time,
      customer_name: booking.customerName,
    },
  });
  if (response.status === 201) return { status: 'booked' };
  if (response.status >= 500) throw new Error(`/bookings answered ${response.status}`);
  if (response.status === 429) return { status: 'refused', message: 'Too many bookings at once. Please wait a minute.' };
  const { message } = (await response.json()) as { message: string };
  return { status: response.status === 409 ? 'taken' : 'refused', message };
}
