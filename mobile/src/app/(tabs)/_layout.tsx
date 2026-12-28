import CalendarCheck from 'lucide-react-native/icons/calendar-check';

import { AppTabs } from '../../kit/components/AppTabs';
import { CalendarDays, Settings } from '../../kit/icons';

export default function TabsLayout() {
  return (
    <AppTabs
      tabs={[
        { name: 'index', href: '/', label: 'Book', icon: CalendarDays },
        { name: 'visits', href: '/visits', label: 'My visits', icon: CalendarCheck },
        { name: 'settings', href: '/settings', label: 'Settings', icon: Settings },
      ]}
    />
  );
}
