import * as Device from 'expo-device';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { socioService } from '@/api/services';
import { colors } from '@/theme';

const ANDROID_CHANNEL_ID = 'default';

let registeredToken: string | null = null;

// Muestra la notificación aunque la app esté en primer plano.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const getProjectId = (): string | undefined =>
  Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

// Obtiene el token de Expo y lo registra en el backend (RF-M05).
// Devuelve null si el entorno no soporta push (simulador, Expo Go en Android) o el usuario lo rechazó.
export async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) return null;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
        name: 'Avisos del club',
        importance: Notifications.AndroidImportance.HIGH,
        lightColor: colors.gold,
      });
    }

    if (!(await ensurePermission())) return null;

    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: getProjectId() });
    await socioService.registrarDispositivo(token, Platform.OS === 'ios' ? 'IOS' : 'ANDROID');
    registeredToken = token;
    return token;
  } catch (error) {
    // Las notificaciones son complementarias: nunca deben impedir el uso de la app.
    console.warn('No fue posible registrar las notificaciones push:', error);
    return null;
  }
}

// Da de baja el dispositivo al cerrar sesión para que no reciba avisos de otra cuenta.
export async function unregisterPushNotifications(): Promise<void> {
  if (!registeredToken) return;
  const token = registeredToken;
  registeredToken = null;
  try {
    await socioService.eliminarDispositivo(token);
  } catch {
    // Si falla (sin conexión), el backend limpiará el token cuando Expo lo reporte como inválido.
  }
}
