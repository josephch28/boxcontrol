import axios, { isAxiosError } from 'axios';
import { env } from '@/config/env';
import { session } from './session';

export const api = axios.create({
  baseURL: env.apiUrl,
  timeout: env.requestTimeoutMs,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = session.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Un 401 fuera del login indica token vencido: se delega al AuthContext para cerrar sesión.
    const isLogin = error.config?.url?.includes('/auth/login');
    if (isAxiosError(error) && error.response?.status === 401 && !isLogin) {
      session.notifyUnauthorized();
    }
    return Promise.reject(error);
  },
);

// Traduce cualquier error de red/servidor a un mensaje apto para el usuario.
export const getErrorMessage = (error: unknown): string => {
  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') return 'El servidor tardó demasiado en responder. Inténtalo de nuevo.';
    if (!error.response) return 'No se pudo conectar con el servidor. Revisa tu conexión a internet.';
    const message = (error.response.data as { message?: string } | undefined)?.message;
    if (message) return message;
  }
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
};
