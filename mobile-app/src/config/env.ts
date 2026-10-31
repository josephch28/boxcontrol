import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 4000;

// Resuelve la URL base de la API:
// 1. EXPO_PUBLIC_API_URL si está definida (builds de producción o redes personalizadas).
// 2. La IP de la máquina que sirve Metro, para que el dispositivo físico alcance al backend local.
// 3. Alias del host en el emulador de Android.
const resolveApiUrl = (): string => {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');

  const devHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (devHost) return `http://${devHost}:${API_PORT}/api`;

  return Platform.OS === 'android' ? `http://10.0.2.2:${API_PORT}/api` : `http://localhost:${API_PORT}/api`;
};

export const env = {
  apiUrl: resolveApiUrl(),
  requestTimeoutMs: 10_000,
} as const;
