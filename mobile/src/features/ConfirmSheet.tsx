import CalendarCheck from 'lucide-react-native/icons/calendar-check';
import { useState } from 'react';

import { useVisits } from '../data/VisitsProvider';
import { displayTime, weekday, type Service } from '../domain/booking';
import { formatRupees } from '../domain/money';
import { longDay } from '../domain/visits';
import { Button } from '../kit/components/Button';
import { Field } from '../kit/components/Field';
import { IconTile, ListRow } from '../kit/components/List';
import { Sheet } from '../kit/components/Sheet';
import { Text } from '../kit/components/Text';
import { useToday } from '../kit/useToday';
import { useOpenCount } from './useOpenCount';

type Props = { open: boolean; service: Service; date: string; time: string; sending: boolean; onClose: () => void; onBook: (name: string) => void };

/** The last look before it counts: what, when, how much, and for whom. */
export function ConfirmSheet(props: Props) {
  const opened = useOpenCount(props.open);
  return <Form key={opened} {...props} />;
}

function Form({ open, service, date, time, sending, onClose, onBook }: Props) {
  const { visits } = useVisits();
  const today = useToday();
  const [name, setName] = useState(visits.at(-1)?.name ?? '');
  const [tried, setTried] = useState(false);
  const missing = !name.trim();

  return (
    <Sheet
      open={open}
      title="Your booking"
      onClose={onClose}
      footer={<Button label={`Book ${weekday(date)}, ${displayTime(time)}`} busy={sending} onPress={() => (missing ? setTried(true) : onBook(name.trim()))} />}
    >
      <ListRow
        leading={<IconTile icon={CalendarCheck} />}
        title={service.name}
        detail={`${longDay(date, today)}, ${displayTime(time)}`}
        value={formatRupees(service.price)}
      />
      <Field
        label="Your name"
        placeholder="Name"
        autoCapitalize="words"
        autoComplete="name"
        maxLength={80}
        value={name}
        onChangeText={setName}
        error={tried && missing ? 'Please write your name.' : null}
      />
      <Text variant="small" mute>The salon sees your name, the service and the time. You pay at the salon.</Text>
    </Sheet>
  );
}
