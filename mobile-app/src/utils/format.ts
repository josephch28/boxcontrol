const MESES_CORTOS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const MESES_LARGOS = [
  'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
  'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE',
];

const pad = (n: number) => String(n).padStart(2, '0');

// Las fechas DATEONLY del backend ("2026-09-30") se interpretan como locales para evitar el desfase UTC.
export const parseDateOnly = (value: string): Date => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const startOfDay = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const diffInDays = (later: Date, earlier: Date): number =>
  Math.round((startOfDay(later).getTime() - startOfDay(earlier).getTime()) / 86_400_000);

export const formatDay = (iso: string): string => pad(new Date(iso).getDate());

export const formatMonthShort = (iso: string): string => MESES_CORTOS[new Date(iso).getMonth()];

export const formatTime = (iso: string): string => {
  const date = new Date(iso);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// "08·10·26", formato del carnet en el mockup.
export const formatCardDate = (dateOnly: string): string => {
  const date = parseDateOnly(dateOnly);
  return `${pad(date.getDate())}·${pad(date.getMonth() + 1)}·${String(date.getFullYear()).slice(-2)}`;
};

export const formatLongDate = (dateOnly: string): string => {
  const date = parseDateOnly(dateOnly);
  return `${pad(date.getDate())} ${MESES_CORTOS[date.getMonth()]} ${date.getFullYear()}`;
};

export const formatCurrency = (amount: number): string =>
  `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

// "AYER", "HOY" o "05 SEP" según cercanía.
export const formatRelativeDay = (iso: string, now: Date = new Date()): string => {
  const days = diffInDays(now, new Date(iso));
  if (days === 0) return 'HOY';
  if (days === 1) return 'AYER';
  return `${formatDay(iso)} ${formatMonthShort(iso)}`;
};

export const monthKey = (date: Date): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

export const monthLabel = (key: string): string => {
  const [year, month] = key.split('-').map(Number);
  return `${MESES_CORTOS[month - 1]} ${String(year).slice(-2)}`;
};

export const monthLabelLong = (key: string): string => {
  const [year, month] = key.split('-').map(Number);
  return `${MESES_LARGOS[month - 1]} ${year}`;
};

// Últimos `count` meses (incluye el actual), del más reciente al más antiguo.
export const recentMonthKeys = (count: number, now: Date = new Date()): string[] =>
  Array.from({ length: count }, (_, i) => monthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)));

export const initials = (nombre: string, apellido: string): string =>
  `${nombre.trim()[0] ?? ''}${apellido.trim()[0] ?? ''}`.toUpperCase();

// "Sucursal Norte - Gym Central" -> "SEDE NORTE"
export const sedeLabel = (nombre: string | null | undefined): string =>
  (nombre ?? 'Sede').split(' - ')[0].replace(/^Sucursal/i, 'Sede').toUpperCase();

export const paymentMethodLabel = (metodo: string): string =>
  ({ EFECTIVO: 'EFECTIVO', TRANSFERENCIA: 'TRANSFERENCIA', TARJETA: 'TARJETA' })[metodo] ?? metodo;
