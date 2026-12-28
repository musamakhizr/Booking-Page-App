import { useLocalSearchParams, useRouter } from 'expo-router';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import { useRef, useState } from 'react';
import { View } from 'react-native';

import { book, type SalonInfo } from '../api/salonApi';
import { useVisits } from '../data/VisitsProvider';
import { displayTime, hasFreeSlot, isFree, weekday } from '../domain/booking';
import { visitId } from '../domain/visits';
import { Button } from '../kit/components/Button';
import { Card, Notice } from '../kit/components/Card';
import { Screen } from '../kit/components/Screen';
import { ErrorState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { BookingSkeleton } from './BookingSkeleton';
import { ConfirmSheet } from './ConfirmSheet';
import { DayPicker } from './DayPicker';
import { ServicePicker } from './ServicePicker';
import { TimePicker } from './TimePicker';
import { useSalon } from './useSalon';

export function BookingScreen() {
  const { info, failed, loading, refresh } = useSalon();
  if (info) return <Booking info={info} failed={failed} loading={loading} refresh={refresh} />;
  return (
    <Screen title="Book your visit" subtitle={failed ? undefined : 'Looking for free times'}>
      {failed && !loading ? <ErrorState title="The salon cannot be reached" text="Check your internet and try again." onRetry={refresh} /> : <BookingSkeleton />}
    </Screen>
  );
}

type Props = { info: SalonInfo; failed: boolean; loading: boolean; refresh: () => Promise<void> };

function Booking({ info: { salon, services, days }, failed, loading, refresh }: Props) {
  const router = useRouter();
  const { remember } = useVisits();
  const { service: wanted } = useLocalSearchParams<{ service?: string }>();
  // A choice made by hand counts until "Book this again" asks for another service.
  const [chosen, setChosen] = useState<{ id: number; wanted?: string } | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const busy = useRef(false);
  const [message, setMessage] = useState<string | null>(null);

  const service = services.find(({ id }) => chosen?.wanted === wanted && id === chosen?.id) ?? services.find(({ name }) => name === wanted) ?? services[0];
  const day = days.find((option) => option.date === date) ?? days.find(hasFreeSlot) ?? days[0];
  // A refresh may show that the chosen time is gone. Then nothing is chosen any more.
  const chosenTime = day && time && isFree(days, day.date, time) ? time : null;

  async function send(name: string) {
    if (!service || !day || !chosenTime || busy.current) return;
    // A second fast tap would find its own booking and call the time taken.
    busy.current = true;
    setSending(true);
    setMessage(null);
    try {
      const result = await book({ serviceId: service.id, date: day.date, time: chosenTime, customerName: name });
      if (result.status === 'booked') {
        const visit = { salon, service: service.name, price: service.price, date: day.date, time: chosenTime, name };
        remember(visit);
        router.push({ pathname: '/visit/[id]', params: { id: visitId(visit), booked: '1' } });
      } else {
        setMessage(result.message);
      }
      if (result.status !== 'refused') setTime(null);
    } catch {
      // The booking may have arrived although the answer did not, so show the real state.
      setMessage('We could not confirm your booking. Please check the times before you try again.');
    }
    busy.current = false;
    setSending(false);
    setOpen(false);
    // Stay on this day, also when it is full now.
    setDate(day.date);
    await refresh();
  }

  function next() {
    if (!chosenTime) return setMessage('Please choose a time first.');
    setMessage(null);
    setOpen(true);
  }

  return (
    <>
      <Screen title={salon} subtitle="Book your visit in 20 seconds" onRefresh={refresh} refreshing={loading}>
        {failed ? (
          <Notice tone="warn" action={<Button small kind="quiet" label="Try again" busy={loading} onPress={refresh} />}>
            The salon cannot be reached. These times may be old.
          </Notice>
        ) : null}
        <Card title="What would you like?">
          <ServicePicker services={services} value={service?.id ?? null} onChange={(id) => setChosen({ id, wanted })} />
        </Card>
        <Card title="Pick a day">
          <DayPicker
            days={days}
            value={day?.date ?? null}
            onChange={(next) => {
              setDate(next);
              setTime(null);
              setMessage(null);
            }}
          />
        </Card>
        <Card title="Pick a time">
          {day && hasFreeSlot(day) ? null : <Text mute>This day is full. Please pick another one.</Text>}
          <TimePicker
            slots={day?.slots ?? []}
            value={chosenTime}
            onChange={(next) => {
              setTime(next);
              setMessage(null);
            }}
          />
        </Card>
        {message ? (
          <View testID="message">
            <Notice tone="bad">{message}</Notice>
          </View>
        ) : null}
        <Button icon={chosenTime ? ArrowRight : undefined} label={day && chosenTime ? `Continue with ${weekday(day.date)}, ${displayTime(chosenTime)}` : 'Pick a time first'} onPress={next} />
      </Screen>
      {service && day ? <ConfirmSheet open={open} service={service} date={day.date} time={chosenTime ?? ''} sending={sending} onClose={() => (sending ? undefined : setOpen(false))} onBook={send} /> : null}
    </>
  );
}
