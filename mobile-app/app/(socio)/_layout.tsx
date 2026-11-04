import { useEffect } from 'react';
import { Tabs, router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { Clock, Dumbbell, QrCode, User } from 'lucide-react-native';
import { registerForPushNotifications } from '@/features/notifications/pushNotifications';
import { colors, fonts, layout } from '@/theme';

type NotificationData = { tipo?: 'VENCIMIENTO' | 'CONTENIDO' };

// Lleva al socio a la pantalla relacionada con el aviso que tocó.
const openFromNotification = (data: NotificationData) => {
  router.navigate(data.tipo === 'CONTENIDO' ? '/rutinas' : '/carnet');
};

export default function SocioTabsLayout() {
  useEffect(() => {
    void registerForPushNotifications();

    // Aviso tocado con la app cerrada: se atiende una sola vez al montar.
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (!response) return;
      openFromNotification(response.notification.request.content.data as NotificationData);
      void Notifications.clearLastNotificationResponseAsync();
    });

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      openFromNotification(response.notification.request.content.data as NotificationData);
    });
    return () => subscription.remove();
  }, []);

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
        name="carnet"
        options={{ title: 'CARNET', tabBarIcon: ({ color }) => <QrCode color={color} size={22} strokeWidth={1.7} /> }}
      />
      <Tabs.Screen
        name="rutinas"
        options={{ title: 'RUTINAS', tabBarIcon: ({ color }) => <Dumbbell color={color} size={22} strokeWidth={1.7} /> }}
      />
      <Tabs.Screen
        name="historial"
        options={{ title: 'HISTORIAL', tabBarIcon: ({ color }) => <Clock color={color} size={22} strokeWidth={1.7} /> }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'PERFIL', tabBarIcon: ({ color }) => <User color={color} size={22} strokeWidth={1.7} /> }}
      />
    </Tabs>
  );
}
