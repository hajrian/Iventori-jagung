import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { Colors } from '@/constants/colors';

export default function RootLayout() {
  useFrameworkReady();

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.neutral50 },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="detail-masuk/[id]"
          options={{
            headerShown: true,
            title: 'Detail Jagung Masuk',
            headerStyle: { backgroundColor: Colors.primary600 },
            headerTintColor: Colors.white,
          }}
        />
        <Stack.Screen
          name="detail-keluar/[id]"
          options={{
            headerShown: true,
            title: 'Detail Jagung Keluar',
            headerStyle: { backgroundColor: Colors.primary600 },
            headerTintColor: Colors.white,
          }}
        />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}
