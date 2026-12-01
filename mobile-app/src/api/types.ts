export type Rol = 'ADMINISTRADOR' | 'RECEPCIONISTA' | 'CLIENTE';

export interface Usuario {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  rol: Rol;
  sucursal: { id: number; nombre: string } | null;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  usuario: Usuario;
}

export type EstadoMembresia = 'ACTIVA' | 'VENCIDA' | 'SIN_MEMBRESIA';

export interface Carnet {
  socio: {
    id: number;
    numeroSocio: string;
    nombre: string;
    apellido: string;
    email: string;
    cedula: string;
    sucursal: string | null;
    codigoQr: string;
  };
  membresia: {
    estado: EstadoMembresia;
    plan: string | null;
    fechaInicio: string | null;
    fechaFin: string | null;
    diasRestantes: number | null;
    porVencer: boolean;
  };
  resumenMes: ResumenAsistencias;
  ultimoIngreso: { fechaHora: string; sucursal: string | null; metodo: MetodoAsistencia } | null;
}

export type MetodoAsistencia = 'QR_SCAN' | 'MANUAL';

export interface ResumenAsistencias {
  total: number;
  meta: number;
  porcentaje: number;
  restantes: number;
}

export interface Asistencia {
  id: number;
  fechaHora: string;
  sucursal: string | null;
  metodo: MetodoAsistencia;
}

export interface AsistenciasResponse {
  resumen: ResumenAsistencias;
  pagination: { page: number; limit: number; total: number; totalPages: number };
  data: Asistencia[];
}

export type MetodoPago = 'EFECTIVO' | 'TRANSFERENCIA' | 'TARJETA';

export interface Pago {
  id: number;
  fechaPago: string;
  monto: number;
  metodoPago: MetodoPago;
  referencia: string | null;
  plan: string;
  sucursal: string | null;
}

export interface PagosResponse {
  resumen: { anio: number; totalInvertido: number; cantidad: number; ultimoPago: string | null };
  data: Pago[];
}

export type TipoContenido = 'RUTINA' | 'ALIMENTACION';
export type NivelContenido = 'PRINCIPIANTE' | 'INTERMEDIO' | 'AVANZADO';

export interface BloqueRutina {
  paso: string;
  duracion: string;
  detalle: string;
}

export interface ComidaPlan {
  momento: string;
  plato: string;
  detalle: string;
}

// El backend persiste el detalle como JSON libre; todos los campos son opcionales.
export interface DetalleContenido {
  resumen?: string;
  duracion?: string;
  caloriasAprox?: number;
  totalBloques?: number;
  foco?: string;
  bloques?: BloqueRutina[];
  macros?: { proteinas: string; carbohidratos: string; grasas: string };
  comidas?: ComidaPlan[];
  hidratacion?: string;
}

export interface Contenido {
  id: number;
  tipo: TipoContenido;
  titulo: string;
  nivel: NivelContenido;
  publicadoEn: string;
  detalle: DetalleContenido;
}

export interface ContenidoResponse {
  count: number;
  data: Contenido[];
}

export interface SocioCheckIn {
  id: number;
  nombreCompleto: string;
  iniciales?: string;
  cedula: string;
  plan?: string;
  diasRestantes?: number;
  fechaVence?: string;
  estadoMembresia: string;
  ultimaMembresia?: string;
}

// Respuesta del check-in: HTTP 200 (permitido) o 403/404 (denegado) comparten estructura.
export interface CheckInResponse {
  success: boolean;
  permitido: boolean;
  yaRegistrado?: boolean;
  message: string;
  data?: { fechaHora: string; sucursal: string; metodo: MetodoAsistencia; socio: SocioCheckIn };
  socio?: SocioCheckIn;
}

// ── Entrenamiento generado automáticamente ─────────────────────
export type NivelEntrenamiento = NivelContenido;
export type ObjetivoEntrenamiento = 'TECNICA' | 'CARDIO' | 'FUERZA';
export type Intensidad = 'SUAVE' | 'MODERADA' | 'ALTA';
export type CategoriaEjercicio =
  | 'CALENTAMIENTO'
  | 'TECNICA'
  | 'DEFENSA'
  | 'PIES'
  | 'SACO'
  | 'ACONDICIONAMIENTO'
  | 'CORE'
  | 'ENFRIAMIENTO';

export interface Ejercicio {
  id: string;
  nombre: string;
  categoria: CategoriaEjercicio;
  nivel: NivelEntrenamiento;
  animacion: string;
  tags: string[];
  musculos: string[];
  descripcion: string;
  pasos: string[];
  errores: string[];
  repeticiones?: string;
}

export interface RutinaItem {
  ejercicio: Ejercicio;
  rounds: number;
  trabajoSeg: number;
  descansoSeg: number;
  repeticiones: string | null;
}

export interface RutinaFase {
  fase: CategoriaEjercicio;
  titulo: string;
  items: RutinaItem[];
}

export interface RutinaDelDia {
  fecha: string;
  titulo: string;
  nivel: NivelEntrenamiento;
  objetivo: ObjetivoEntrenamiento;
  intensidad: Intensidad;
  motivo: string;
  duracionMin: number;
  kcalAprox: number;
  totalEjercicios: number;
  fases: RutinaFase[];
}

export interface PerfilEntrenamiento {
  nivel: NivelEntrenamiento;
  objetivo: ObjetivoEntrenamiento;
}

// ── Personal (recepción y administración) ─────────────────────
/** 'TODAS' solo aplica al administrador */
export type SucursalFiltro = number | 'TODAS';

export interface Sucursal {
  id: number;
  nombre: string;
  estado: 'ACTIVA' | 'INACTIVA';
  capacidad: number;
}

export interface DashboardMetrics {
  kpis: {
    sociosActivos: { total: number };
    porVencer: { total: number };
    ingresosMes: { total: string; totalNumero: number };
    ingresosHoy: { total: string; transacciones: number };
    asistenciasHoy: {
      total: number;
      desglose: { id: number; nombre: string; asistencias: number; capacidad: number; aforo: string }[];
    };
  };
  porVencerLista: {
    id: number;
    clienteId: number;
    nombre: string;
    iniciales: string;
    plan: string;
    sucursal: string;
    diasRestantes: number;
    urgencia: string;
  }[];
  checkInsEnVivo: { id: number; socio: string; plan: string; sucursal: string; hora: string; metodo: MetodoAsistencia }[];
}

export type EstadoSocioFiltro = 'ACTIVOS' | 'VENCIDOS' | 'NUEVOS' | 'BAJAS';

export interface ClienteResumen {
  id: number;
  nombreCompleto: string;
  cedula: string;
  telefono: string | null;
  sucursal: string | null;
  sucursalId: number;
  estadoUsuario: 'ACTIVO' | 'INACTIVO';
  estadoMembresia: 'ACTIVO' | 'VENCIDO' | 'SIN_MEMBRESIA';
  diasRestantes: number | null;
  venceLabel: string;
  planActual: string | null;
}

export interface TipoMembresia {
  id: number;
  nombre: string;
  precio: string;
  duracionDias: number;
  estado: 'ACTIVA' | 'INACTIVA';
}

export interface ClienteDetalle {
  id: number;
  cedula: string;
  codigoQr: string;
  sucursalOrigenId: number;
  nombreCompleto: string;
  estadoMembresia: 'ACTIVO' | 'VENCIDO' | 'SIN_MEMBRESIA';
  diasRestantes: number | null;
  venceLabel: string;
  usuario: { nombre: string; apellido: string; email: string; telefono: string | null; estado: 'ACTIVO' | 'INACTIVO' };
  sucursalOrigen: { id: number; nombre: string } | null;
  membresiaActual: { fechaInicio: string; fechaFin: string; tipoMembresia: TipoMembresia | null } | null;
  asistencias: { id: number; fechaHora: string; metodo: MetodoAsistencia; sucursal: { nombre: string } | null }[];
  estadisticas: { asistenciasMes: number; asistenciasTotal: number; totalPagadoAnio: number; mesesActivo: number };
}

export interface PagoHistorial {
  id: number;
  reciboNumero: string;
  monto: number;
  metodoPago: MetodoPago;
  fechaPago: string;
  plan: string;
  sucursal: string | null;
}

export interface RegistrarPagoInput {
  clienteId: number;
  tipoMembresiaId: number;
  sucursalId: number;
  monto: number;
  metodoPago: MetodoPago;
  referencia?: string;
}

export interface PagoRegistrado {
  message: string;
  data: {
    reciboNumero: string;
    monto: string | number;
    metodoPago: MetodoPago;
    cliente: { nombreCompleto: string };
    membresia: { plan: string; fechaInicio: string; fechaFin: string };
  };
}
