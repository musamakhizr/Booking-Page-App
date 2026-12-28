import { Stack } from 'expo-router';
import CalendarCheck from 'lucide-react-native/icons/calendar-check';
import Sparkles from 'lucide-react-native/icons/sparkles';

import { brand } from '../brand';
import { VisitsProvider } from '../data/VisitsProvider';
import { usePreferences } from '../kit/data/preferences';
import { ShieldCheck } from '../kit/icons';
import { KitProvider } from '../kit/KitProvider';
import { Welcome } from '../kit/screens/Welcome';

const PAGES = [
  { icon: Sparkles, title: 'Book in 20 seconds', text: 'Choose a service, a day and a time. No call and no waiting for an answer.' },
  { icon: CalendarCheck, title: 'Your time is yours', text: 'You see only times that are free. Nobody else can get the same one.' },
  { icon: ShieldCheck, title: 'Only your name', text: 'No account and no phone number. The salon gets your name and your time, nothing else.' },
];

export default function RootLayout() {
  return (
    <KitProvider brand={brand}>
      <VisitsProvider>
        <Pages />
      </VisitsProvider>
    </KitProvider>
  );
}

function Pages() {
  const { welcomed, change } = usePreferences();
  if (!welcomed) return <Welcome pages={PAGES} onStart={() => change({ welcomed: true })} />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
