import { useRouter } from 'expo-router';
import CalendarCheck from 'lucide-react-native/icons/calendar-check';
import { StyleSheet, View } from 'react-native';

import { useVisits } from '../data/VisitsProvider';
import { dayOfMonth, displayTime, weekday } from '../domain/booking';
import { dayWords, splitVisits, visitId, type Visit } from '../domain/visits';
import { Card } from '../kit/components/Card';
import { ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { dayTitle } from '../kit/logic/calendar';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';
import { useToday } from '../kit/useToday';

export function VisitsScreen() {
  const router = useRouter();
  const today = useToday();
  const { colors } = useTheme();
  const { visits } = useVisits();
  const { next, earlier } = splitVisits(visits, today);
  const first = next[0];

  return (
    <Screen
      title="My visits"
      hero={
        first ? (
          <View testID="next-visit">
            <Text color={colors.onHeroMute}>Next at {first.salon}</Text>
            <Text variant="title" color={colors.onHero}>{dayWords(first.date, today)}</Text>
            <Text color={colors.onHero}>{`${displayTime(first.time)}, ${first.service}`}</Text>
          </View>
        ) : null
      }
    >
      {next.length ? next.map((visit) => <VisitCard key={visitId(visit)} visit={visit} today={today} />) : (
        <EmptyState icon={CalendarCheck} title="No visit planned" text="What you book with this phone stands here, so you never forget the time." action={{ label: 'Book a visit', onPress: () => router.navigate('/') }} />
      )}
      {earlier.length ? <Text variant="heading" accessibilityRole="header">Earlier</Text> : null}
      {earlier.map((visit) => <VisitCard key={visitId(visit)} visit={visit} today={today} />)}
    </Screen>
  );
}

function VisitCard({ visit, today }: { visit: Visit; today: string }) {
  const router = useRouter();
  const { colors } = useTheme();
  const { service, name, date, time } = visit;
  const over = date < today;
  return (
    <Card testID="visit" accessibilityLabel={`Open ${service}, ${dayWords(date, today)}, ${displayTime(time)}`} onPress={() => router.push({ pathname: '/visit/[id]', params: { id: visitId(visit) } })} style={{ paddingVertical: space.m }}>
      <ListRow
        leading={
          <View style={[styles.day, { backgroundColor: over ? colors.soft : colors.linkSoft }]}>
            <Text variant="tiny" color={over ? colors.mute : colors.link}>{weekday(date).slice(0, 3)}</Text>
            <Text variant="heading" color={over ? colors.mute : colors.link}>{dayOfMonth(date)}</Text>
          </View>
        }
        title={service}
        detail={over ? dayTitle(date) : `${dayWords(date, today).split(',')[0]}, for ${name}`}
        value={displayTime(time)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({ day: { width: 52, height: 56, borderRadius: radius.m, alignItems: 'center', justifyContent: 'center' } });
