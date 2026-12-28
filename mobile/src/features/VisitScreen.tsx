import { useLocalSearchParams, useRouter } from 'expo-router';
import CalendarX from 'lucide-react-native/icons/calendar-x';
import Clock from 'lucide-react-native/icons/clock';
import Scissors from 'lucide-react-native/icons/scissors';
import Share2 from 'lucide-react-native/icons/share-2';
import User from 'lucide-react-native/icons/user';
import { Share, View } from 'react-native';

import { useVisits } from '../data/VisitsProvider';
import { displayTime } from '../domain/booking';
import { formatRupees } from '../domain/money';
import { dayWords, visitId, visitMessage } from '../domain/visits';
import { Button } from '../kit/components/Button';
import { Card, Notice } from '../kit/components/Card';
import { useToast } from '../kit/components/Feedback';
import { IconTile, ListRow } from '../kit/components/List';
import { SuccessMark } from '../kit/components/Progress';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { CalendarDays } from '../kit/icons';
import { space } from '../kit/theme/tokens';
import { useToday } from '../kit/useToday';

export function VisitScreen() {
  const router = useRouter();
  const toast = useToast();
  const today = useToday();
  const { visits } = useVisits();
  const { id, booked } = useLocalSearchParams<{ id: string; booked?: string }>();
  const visit = visits.find((other) => visitId(other) === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/visits'));

  if (!visit) {
    return (
      <Screen title="Visit" onBack={back}>
        <EmptyState icon={CalendarX} title="This phone does not know this visit" text="Only visits booked with this phone are shown here." action={{ label: 'My visits', onPress: () => router.navigate('/visits') }} />
      </Screen>
    );
  }

  const { salon, service, price, date, time, name } = visit;
  const day = dayWords(date, today);
  const over = date < today;

  async function share() {
    try {
      await Share.share({ message: visitMessage(visit!) });
    } catch (error) {
      // In a browser, closing the window for sharing counts as an error too.
      if ((error as Error).name !== 'AbortError') toast({ tone: 'bad', text: 'Sharing does not work here.' });
    }
  }

  return (
    <Screen title={booked ? 'You are booked' : over ? 'Earlier visit' : 'Your visit'} subtitle={salon} onBack={back}>
      {booked ? (
        <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: space.m, paddingVertical: space.s }}>
          <SuccessMark />
          <Text testID="booked" variant="strong" style={{ textAlign: 'center' }}>{`Booked for ${name}: ${service}, ${day} at ${displayTime(time)}.`}</Text>
          <Text mute>See you soon!</Text>
        </View>
      ) : null}
      <Card>
        <ListRow leading={<IconTile icon={Clock} />} title={`${day}, ${displayTime(time)}`} detail="By the clock of the salon" />
        <ListRow leading={<IconTile icon={Scissors} />} title={service} detail={`${formatRupees(price)}, you pay at the salon`} />
        <ListRow leading={<IconTile icon={User} />} title={name} detail="The name for your booking" />
      </Card>
      {over ? null : (
        <>
          <Notice tone="info">You cannot come? Please tell the salon. A booking cannot be cancelled in the app.</Notice>
          <Button kind="quiet" icon={Share2} label="Share the details" onPress={share} />
        </>
      )}
      <Button kind={booked ? 'quiet' : 'main'} icon={CalendarDays} label={over ? 'Book this again' : 'Book another visit'} onPress={() => router.navigate({ pathname: '/', params: over ? { service } : {} })} />
    </Screen>
  );
}
