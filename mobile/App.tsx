import { PlusJakartaSans_600SemiBold, PlusJakartaSans_800ExtraBold, useFonts } from '@expo-google-fonts/plus-jakarta-sans';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BookingScreen } from './src/features/BookingScreen';
import { colors, fonts } from './src/theme';

export default function App() {
  const [fontsReady, fontError] = useFonts({
    [fonts.medium]: PlusJakartaSans_600SemiBold,
    [fonts.heavy]: PlusJakartaSans_800ExtraBold,
  });

  // Without the font the app still works in the system font, so an error does not stop it.
  if (!fontsReady && !fontError) return <View style={{ flex: 1, backgroundColor: colors.background }} />;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <BookingScreen />
    </SafeAreaProvider>
  );
}
