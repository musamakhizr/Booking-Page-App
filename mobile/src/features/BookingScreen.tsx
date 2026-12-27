import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, StyleSheet, View } from 'react-native';

import { book, loadSalon, type SalonInfo } from '../api/salonApi';
import { dayOfMonth, displayTime, hasFreeSlot, isFree, weekday } from '../domain/booking';
import { formatRupees } from '../domain/money';
import { colors, radius } from '../theme';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';

const NO_CONNECTION = 'The salon cannot be reached. Check your internet and try again.';

export function BookingScreen() {
  const [info, setInfo] = useState<SalonInfo | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setInfo(await loadSalon());
      setProblem(null);
    } catch {
      setProblem(NO_CONNECTION);
    }
  }, []);

  // Others book while this app is in the background, so look again when it comes back.
  useEffect(() => {
    void refresh();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => listener.remove();
  }, [refresh]);

  if (!info) {
    return (
      <Screen problem={problem}>
        <Text variant="title" accessibilityRole="header">Book your visit</Text>
        {problem ? <Button label="Try again" onPress={refresh} /> : <ActivityIndicator size="large" color={colors.pop} />}
      </Screen>
    );
  }

  const { salon, services, days } = info;
  const service = services.find(({ id }) => id === serviceId) ?? services[0];
  const day = days.find((option) => option.date === date) ?? days.find(hasFreeSlot) ?? days[0];
  // A refresh may show that the chosen time is gone. Then nothing is chosen any more.
  const chosenTime = day && time && isFree(days, day.date, time) ? time : null;

  async function send() {
    if (!service || !day) return;
    if (!chosenTime || !name.trim()) {
      setMessage('Please choose a time and write your name.');
      return;
    }
    setSending(true);
    setMessage(null);
    try {
      const result = await book({ serviceId: service.id, date: day.date, time: chosenTime, customerName: name.trim() });
      if (result.status === 'booked') {
        setMessage(`Booked for ${name.trim()}: ${service.name}, ${weekday(day.date)} at ${displayTime(chosenTime)}. See you soon!`);
        // Stay on this day, also when it is full now.
        setDate(day.date);
      } else {
        setMessage(result.message);
      }
      if (result.status !== 'refused') setTime(null);
      await refresh();
    } catch {
      // The booking may have arrived although the answer did not, so show the real state.
      setMessage('We could not confirm your booking. Please check the times before you try again.');
      await refresh();
    } finally {
      setSending(false);
    }
  }

  return (
    <Screen problem={problem}>
      <View>
        <Text variant="title" accessibilityRole="header">{salon}</Text>
        <Text variant="small">Book your visit in 20 seconds</Text>
      </View>

      <View style={{ gap: 8 }} accessibilityRole="radiogroup">
        {services.map((option) => {
          const chosen = option.id === service?.id;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityLabel={`${option.name}, ${formatRupees(option.price)}`}
              accessibilityState={{ checked: chosen }}
              onPress={() => setServiceId(option.id)}
              style={[styles.service, chosen && { borderColor: colors.pop }]}
            >
              <View style={[styles.dot, chosen && { borderColor: colors.pop, backgroundColor: colors.pop }]} />
              <Text variant="strong" style={{ flex: 1 }}>{option.name}</Text>
              <Text>{formatRupees(option.price)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text variant="heading">Pick a day</Text>
      <View style={styles.days} accessibilityRole="radiogroup">
        {days.map((option) => {
          const chosen = option.date === day?.date;
          const color = chosen ? { color: colors.onPop } : null;
          return (
            <Pressable
              key={option.date}
              accessibilityRole="radio"
              accessibilityLabel={`${weekday(option.date)} ${dayOfMonth(option.date)}${hasFreeSlot(option) ? '' : ', full'}`}
              accessibilityState={{ checked: chosen }}
              onPress={() => {
                setDate(option.date);
                setTime(null);
                setMessage(null);
              }}
              style={[styles.day, chosen && { backgroundColor: colors.pop }]}
            >
              <Text variant="small" style={[{ color: colors.ink }, color]}>{weekday(option.date).slice(0, 3)}</Text>
              <Text variant="heading" style={[{ fontSize: 22 }, color]}>{dayOfMonth(option.date)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text variant="heading">Pick a time</Text>
      <View style={styles.slots}>
        {day?.slots.map((slot) => {
          const chosen = slot.time === chosenTime;
          return (
            <Pressable
              key={slot.time}
              accessibilityRole="button"
              accessibilityLabel={`${displayTime(slot.time)}${slot.free ? '' : ', taken'}`}
              accessibilityState={{ disabled: !slot.free, selected: chosen }}
              disabled={!slot.free}
              onPress={() => {
                setTime(slot.time);
                setMessage(null);
              }}
              style={[styles.slot, !slot.free && styles.taken, chosen && { backgroundColor: colors.pop }]}
            >
              <Text style={[!slot.free && styles.takenText, chosen && { color: colors.onPop }]}>{displayTime(slot.time)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text variant="heading">Your name</Text>
      <Field label="Your name" placeholder="Name" maxLength={80} value={name} onChangeText={setName} style={{ backgroundColor: colors.card }} />
      <Button
        label={sending ? 'Booking…' : day && chosenTime ? `Book ${weekday(day.date)}, ${displayTime(chosenTime)}` : 'Pick a time first'}
        disabled={sending}
        onPress={send}
      />
      {message ? (
        <View testID="message" accessibilityRole="alert" style={styles.message}>
          <Text variant="strong" style={{ color: '#fff' }}>{message}</Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  service: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    borderRadius: radius.control,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.card,
    paddingHorizontal: 14,
  },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: '#d9a9bf' },
  days: { flexDirection: 'row', gap: 7 },
  day: { flex: 1, minHeight: 64, borderRadius: 18, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { flexGrow: 1, flexBasis: '30%', minHeight: 48, borderRadius: radius.control, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  taken: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#f5c4d8' },
  takenText: { color: '#b07a93', textDecorationLine: 'line-through' },
  message: { backgroundColor: colors.ink, borderRadius: 20, padding: 16 },
});
