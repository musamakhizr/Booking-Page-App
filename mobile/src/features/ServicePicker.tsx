import { StyleSheet, View } from 'react-native';

import type { Service } from '../domain/booking';
import { formatRupees } from '../domain/money';
import { Press } from '../kit/components/Press';
import { Text } from '../kit/components/Text';
import { Check } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';

type Props = { services: Service[]; value: number | null; onChange: (id: number) => void };

export function ServicePicker({ services, value, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Service" style={{ gap: space.s }}>
      {services.map(({ id, name, price }) => {
        const chosen = id === value;
        return (
          <Press
            key={id}
            accessibilityRole="radio"
            accessibilityLabel={`${name}, ${formatRupees(price)}`}
            aria-checked={chosen}
            onPress={() => onChange(id)}
            sink={0.985}
            style={[styles.service, { backgroundColor: chosen ? colors.linkSoft : colors.soft, borderColor: chosen ? colors.link : 'transparent' }]}
          >
            <View style={[styles.mark, { borderColor: chosen ? colors.link : colors.mute, backgroundColor: chosen ? colors.link : 'transparent' }]}>
              {chosen ? <Check size={14} color={colors.card} strokeWidth={4} /> : null}
            </View>
            <Text variant="strong" style={{ flex: 1 }}>{name}</Text>
            <Text variant="strong" color={chosen ? colors.link : colors.mute}>{formatRupees(price)}</Text>
          </Press>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  service: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 56, borderRadius: radius.m, borderWidth: 1.5, paddingHorizontal: space.m },
  mark: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
