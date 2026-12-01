import { Tabs } from 'expo-router';
import { LayoutDashboard, ScanLine, User, Users } from 'lucide-react-native';
import { colors, fonts, layout } from '@/theme';

// App del personal (recepción y administración): versión simplificada del panel web.
export default function StaffTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.5 },
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          height: layout.tabBarHeight,
          paddingTop: 8,
          paddingBottom: 10,
        },
      }}
    >
      <Tabs.Screen
        name="panel"
        options={{ title: 'PANEL', tabBarIcon: ({ color }) => <LayoutDashboard color={color} size={22} strokeWidth={1.7} /> }}
      />
      <Tabs.Screen
        name="escaner"
        options={{ title: 'ESCÁNER', tabBarIcon: ({ color }) => <ScanLine color={color} size={22} strokeWidth={1.7} /> }}
      />
      <Tabs.Screen
        name="socios"
        options={{ title: 'SOCIOS', tabBarIcon: ({ color }) => <Users color={color} size={22} strokeWidth={1.7} /> }}
      />
      <Tabs.Screen
        name="cuenta"
        options={{ title: 'CUENTA', tabBarIcon: ({ color }) => <User color={color} size={22} strokeWidth={1.7} /> }}
      />
    </Tabs>
  );
}
