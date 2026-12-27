import Constants from 'expo-constants';

const PORT = 8000;

/**
 * A real build must set EXPO_PUBLIC_API_URL. While developing, the server runs on the same
 * computer as Expo, so the phone can use the address it already got the app from.
 */
export function serverAddress(): string {
  const fromSettings = process.env.EXPO_PUBLIC_API_URL;
  if (fromSettings) return fromSettings.replace(/\/+$/, '');
  const computer = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
  return `http://${computer}:${PORT}`;
}
