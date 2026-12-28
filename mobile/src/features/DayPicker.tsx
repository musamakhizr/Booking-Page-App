import { StyleSheet, View } from 'react-native';

import { dayOfMonth, freeTimes, weekday, type Day } from '../domain/booking';
import { Press } from '../kit/components/Press';
import { Text } from '../kit/components/Text';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';

type Props = { days: Day[]; value: string | null; onChange: (date: string) => void };

export function DayPicker({ days, value, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Day" style={styles.days}>
      {days.map((day) => {
        const chosen = day.date === value;
        const free = freeTimes(day);
        const words = free ? `${free} free` : 'full';
        const color = chosen ? colors.onAccent : colors.ink;
        return (
          <Press
            key={day.date}
            accessibilityRole="radio"
            accessibilityLabel={`${weekday(day.date)} ${dayOfMonth(day.date)}, ${words}`}
            aria-checked={chosen}
            onPress={() => onChange(day.date)}
            style={[styles.day, { backgroundColor: chosen ? colors.accent : colors.soft }]}
          >
            <Text variant="small" color={color}>{weekday(day.date).slice(0, 3)}</Text>
            <Text variant="heading" color={color} style={{ fontSize: 22 }}>{dayOfMonth(day.date)}</Text>
            <Text variant="tiny" color={chosen ? colors.onAccent : colors.mute}>{words}</Text>
          </Press>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  days: { flexDirection: 'row', gap: 6 },
  day: { flex: 1, minHeight: 80, borderRadius: radius.m, alignItems: 'center', justifyContent: 'center', paddingVertical: space.s },
});
