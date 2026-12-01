import type { ClienteResumen } from '@/api/types';
import type { PillTone } from '@/components/ui/Pill';

const DIAS_POR_VENCER = 7;

type EstadoBase = Pick<ClienteResumen, 'estadoMembresia' | 'diasRestantes' | 'venceLabel'> & {
  estadoUsuario: 'ACTIVO' | 'INACTIVO';
};

// Etiqueta y color del estado de un socio, con las mismas reglas que el panel web.
export function estadoSocio({ estadoUsuario, estadoMembresia, diasRestantes, venceLabel }: EstadoBase): { label: string; tone: PillTone } {
  if (estadoUsuario === 'INACTIVO') return { label: 'DE BAJA', tone: 'neutral' };
  if (estadoMembresia === 'SIN_MEMBRESIA') return { label: 'SIN PLAN', tone: 'neutral' };
  if (estadoMembresia === 'VENCIDO') return { label: venceLabel, tone: 'danger' };
  if (diasRestantes !== null && diasRestantes <= DIAS_POR_VENCER) return { label: `VENCE ${venceLabel}`, tone: 'warning' };
  return { label: 'ACTIVO', tone: 'success' };
}

export const initialsFrom = (nombreCompleto: string): string => {
  const [first = '', second = ''] = nombreCompleto.trim().split(/\s+/);
  return `${first[0] ?? ''}${second[0] ?? ''}`.toUpperCase();
};

export const planCorto = (plan: string | null | undefined): string =>
  (plan ?? 'SIN PLAN').replace(/^Plan\s+/i, '').toUpperCase();
