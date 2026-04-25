import { Tabs } from 'expo-router';
import { Hop as Home, CircleArrowDown as ArrowDownCircle, CircleArrowUp as ArrowUpCircle, ClipboardList } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { Platform } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary600,
        tabBarInactiveTintColor: Colors.neutral400,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.neutral200,
          borderTopWidth: 1,
          height: Platform.OS === 'web' ? 60 : 80,
          paddingBottom: Platform.OS === 'web' ? 8 : 20,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ size, color }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="masuk"
        options={{
          title: 'Masuk',
          tabBarIcon: ({ size, color }) => <ArrowDownCircle size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="keluar"
        options={{
          title: 'Keluar',
          tabBarIcon: ({ size, color }) => <ArrowUpCircle size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="riwayat"
        options={{
          title: 'Riwayat',
          tabBarIcon: ({ size, color }) => <ClipboardList size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
