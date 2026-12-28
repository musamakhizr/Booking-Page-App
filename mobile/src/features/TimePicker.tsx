import { StyleSheet, View } from 'react-native';

import { displayTime, partsOfDay, type Slot } from '../domain/booking';
import { Press } from '../kit/components/Press';
import { Text } from '../kit/components/Text';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space, TOUCH } from '../kit/theme/tokens';

type Props = { slots: Slot[]; value: string | null; onChange: (time: string) => void };

export function TimePicker({ slots, value, onChange }: Props) {
  return partsOfDay(slots).map((part) => (
    <View key={part.title} style={{ gap: space.s }}>
      <Text variant="small" mute>{part.title}</Text>
      <View style={styles.slots}>
        {part.slots.map((slot) => <TimeButton key={slot.time} slot={slot} chosen={slot.time === value} onPress={() => onChange(slot.time)} />)}
      </View>
    </View>
  ));
}

function TimeButton({ slot, chosen, onPress }: { slot: Slot; chosen: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const time = displayTime(slot.time);
  // A taken time has no colour, a border and a line through it, so nobody has to tell it apart by colour alone.
  if (!slot.free) {
    return (
      <View accessible accessibilityRole="button" accessibilityLabel={`${time}, taken`} accessibilityState={{ disabled: true }} style={[styles.slot, styles.taken, { borderColor: colors.line }]}>
        <Text mute style={styles.crossed}>{time}</Text>
      </View>
    );
  }
  return (
    <Press accessibilityLabel={time} accessibilityState={{ selected: chosen }} onPress={onPress} style={[styles.slot, { backgroundColor: chosen ? colors.accent : colors.soft }]}>
      <Text variant="strong" color={chosen ? colors.onAccent : colors.ink}>{time}</Text>
    </Press>
  );
}

const styles = StyleSheet.create({
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  slot: { width: '31%', minHeight: TOUCH, borderRadius: radius.m, alignItems: 'center', justifyContent: 'center' },
  taken: { borderWidth: 1.5 },
  crossed: { textDecorationLine: 'line-through' },
});
