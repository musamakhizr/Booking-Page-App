import { useVisits } from '../data/VisitsProvider';
import { Button } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { useConfirm, useToast } from '../kit/components/Feedback';
import { Screen } from '../kit/components/Screen';
import { Text } from '../kit/components/Text';
import { Trash } from '../kit/icons';
import { AboutCard, AppearanceCard } from '../kit/screens/SettingsParts';

export function SettingsScreen() {
  const { visits, forgetAll } = useVisits();
  const confirm = useConfirm();
  const toast = useToast();

  async function forget() {
    const sure = await confirm({ title: 'Delete the list of your visits?', text: 'It is deleted from this phone. Your bookings at the salon stay as they are.', confirm: 'Delete', danger: true });
    if (!sure) return;
    forgetAll();
    toast({ text: 'The list is deleted from this phone.' });
  }

  return (
    <Screen title="Settings">
      <AppearanceCard />
      <Card title="Your visits">
        <Text variant="small" mute>{visits.length ? `This phone remembers ${visits.length === 1 ? '1 visit' : `${visits.length} visits`}. The salon has its own list.` : 'This phone remembers no visit yet.'}</Text>
        {visits.length ? <Button kind="danger" icon={Trash} label="Delete the list" onPress={forget} /> : null}
      </Card>
      <AboutCard
        privacy="When you book, the app sends your name, the service, the day and the time to the server of the salon. It sends nothing else. A list of your visits is saved on this phone. There is no account, no advertising and no tracking, and other customers never see your name."
        help={[
          { question: 'How do I cancel or move a visit?', answer: 'Please tell the salon. The app cannot do that yet.' },
          { question: 'Why is a time crossed out?', answer: 'Somebody has booked it. The salon has one chair, so each time can be booked once.' },
          { question: 'The connection broke while booking. What now?', answer: 'Look at the times again. If your time is crossed out now, your booking may have arrived. Please ask the salon before you book again.' },
          { question: 'Do I pay in the app?', answer: 'No. You pay at the salon.' },
        ]}
      />
    </Screen>
  );
}
