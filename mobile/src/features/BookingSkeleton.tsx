import { View } from 'react-native';

import { Card } from '../kit/components/Card';
import { Skeleton } from '../kit/components/Progress';
import { radius, space } from '../kit/theme/tokens';

/** The shape of the page while the free times are on their way. */
export function BookingSkeleton() {
  return (
    <View accessibilityLabel="Loading" accessibilityRole="progressbar" style={{ gap: space.l }}>
      <Card>
        <Skeleton width="55%" height={22} />
        {[1, 2, 3].map((row) => <Skeleton key={row} height={56} round={radius.m} />)}
      </Card>
      <Card>
        <Skeleton width="40%" height={22} />
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {[1, 2, 3, 4, 5].map((day) => (
            <View key={day} style={{ flex: 1 }}>
              <Skeleton height={76} round={radius.m} />
            </View>
          ))}
        </View>
      </Card>
      <Card>
        <Skeleton width="45%" height={22} />
        <Skeleton height={48} round={radius.m} />
        <Skeleton height={48} round={radius.m} />
      </Card>
    </View>
  );
}
