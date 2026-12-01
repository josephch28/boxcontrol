import { isAxiosError } from 'axios';
import { api } from './client';
import type {
  AsistenciasResponse,
  Carnet,
  CheckInResponse,
  ClienteDetalle,
  ClienteResumen,
  ContenidoResponse,
  DashboardMetrics,
  Ejercicio,
  LoginResponse,
  PagoHistorial,
  PagoRegistrado,
  PagosResponse,
  PerfilEntrenamiento,
  RegistrarPagoInput,
  RutinaDelDia,
  Sucursal,
  SucursalFiltro,
  EstadoSocioFiltro,
  TipoContenido,
  TipoMembresia,
} from './types';

export const authService = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { email: email.trim().toLowerCase(), password }).then((r) => r.data),

  solicitarRecuperacion: (email: string) =>
    api.post<{ message: string }>('/auth/recuperar', { email: email.trim().toLowerCase() }).then((r) => r.data.message),

  restablecerPassword: (email: string, codigo: string, password: string) =>
    api
      .post<{ message: string }>('/auth/restablecer', { email: email.trim().toLowerCase(), codigo, password })
      .then((r) => r.data.message),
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
  // Por QR (escáner) o por cédula (ingreso manual). sucursalId solo lo usa el administrador.
  async registrarIngreso(
    identificador: { codigoQr: string } | { cedula: string },
    sucursalId?: number,
  ): Promise<CheckInResponse> {
    const metodo = 'codigoQr' in identificador ? 'QR_SCAN' : 'MANUAL';
    try {
      const { data } = await api.post<CheckInResponse>('/asistencias/checkin', { ...identificador, metodo, sucursalId });
      return data;
    } catch (error) {
      if (isAxiosError<CheckInResponse>(error) && error.response?.data && 'permitido' in error.response.data) {
        return error.response.data;
      }
      throw error;
    }
  },
};

// El backend fija la sucursal del recepcionista; 'TODAS' solo tiene efecto para el administrador.
const sedeParam = (sucursalId: SucursalFiltro) => ({ sucursalId: String(sucursalId) });

export const staffService = {
  getDashboard: (sucursalId: SucursalFiltro) =>
    api.get<{ data: DashboardMetrics }>('/dashboard/metrics', { params: sedeParam(sucursalId) }).then((r) => r.data.data),

  getClientes: (params: { q: string; estado: EstadoSocioFiltro; sucursalId: SucursalFiltro }) =>
    api
      .get<{ data: ClienteResumen[] }>('/clientes', { params: { ...params, ...sedeParam(params.sucursalId) } })
      .then((r) => r.data.data),

  getCliente: (id: number) => api.get<{ data: ClienteDetalle }>(`/clientes/${id}`).then((r) => r.data.data),

  getPagosCliente: (id: number) => api.get<{ data: PagoHistorial[] }>(`/pagos/cliente/${id}`).then((r) => r.data.data),

  getTiposMembresia: () => api.get<{ data: TipoMembresia[] }>('/tipos-membresia').then((r) => r.data.data),

  getSucursales: () => api.get<{ data: Sucursal[] }>('/sucursales').then((r) => r.data.data),

  registrarPago: (input: RegistrarPagoInput) => api.post<PagoRegistrado>('/pagos', input).then((r) => r.data),
};
