import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { colors } from '../src/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{
        headerShown: false,
        animation: 'fade',
        orientation: 'landscape',
        contentStyle: { backgroundColor: colors.background },
      }} />
    </>
  );
}
