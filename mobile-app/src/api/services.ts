import { isAxiosError } from 'axios';
import { api } from './client';
import type {
  AsistenciasResponse,
  Carnet,
  CheckInResponse,
  ContenidoResponse,
  Ejercicio,
  LoginResponse,
  PagosResponse,
  PerfilEntrenamiento,
  RutinaDelDia,
  TipoContenido,
} from './types';

export const authService = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { email: email.trim().toLowerCase(), password }).then((r) => r.data),
};

export const socioService = {
  getCarnet: () => api.get<{ data: Carnet }>('/movil/carnet').then((r) => r.data.data),

  getAsistencias: (mes: string) =>
    api.get<AsistenciasResponse>('/movil/asistencias', { params: { mes, limit: 100 } }).then((r) => r.data),

  getPagos: (anio: number) => api.get<PagosResponse>('/movil/pagos', { params: { anio } }).then((r) => r.data),

  getContenido: (tipo?: TipoContenido) =>
    api.get<ContenidoResponse>('/movil/contenido', { params: { tipo } }).then((r) => r.data.data),

  getRutinaDelDia: () => api.get<{ data: RutinaDelDia }>('/movil/rutina-del-dia').then((r) => r.data.data),

  getEjercicios: () => api.get<{ data: Ejercicio[] }>('/movil/ejercicios').then((r) => r.data.data),

  getPerfilEntrenamiento: () =>
    api.get<{ data: PerfilEntrenamiento }>('/movil/perfil-entrenamiento').then((r) => r.data.data),

  actualizarPerfilEntrenamiento: (perfil: PerfilEntrenamiento) =>
    api.put<{ data: PerfilEntrenamiento }>('/movil/perfil-entrenamiento', perfil).then((r) => r.data.data),

  registrarDispositivo: (token: string, plataforma: 'ANDROID' | 'IOS') =>
    api.post('/movil/dispositivos', { token, plataforma }),

  eliminarDispositivo: (token: string) => api.delete('/movil/dispositivos', { data: { token } }),
};

export const recepcionService = {
  // El backend responde 403/404 con el detalle del socio cuando se deniega el acceso;
  // esos casos son resultados de negocio válidos, no errores de la aplicación.
  async registrarIngreso(codigoQr: string): Promise<CheckInResponse> {
    try {
      const { data } = await api.post<CheckInResponse>('/asistencias/checkin', { codigoQr, metodo: 'QR_SCAN' });
      return data;
    } catch (error) {
      if (isAxiosError<CheckInResponse>(error) && error.response?.data && 'permitido' in error.response.data) {
        return error.response.data;
      }
      throw error;
    }
  },
};
