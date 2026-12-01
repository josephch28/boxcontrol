import type { CategoriaEjercicio, Intensidad, NivelEntrenamiento, ObjetivoEntrenamiento } from '@/api/types';
import type { PillTone } from '@/components/ui/Pill';

export const NIVEL_LABEL: Record<NivelEntrenamiento, string> = {
  PRINCIPIANTE: 'PRINCIPIANTE',
  INTERMEDIO: 'INTERMEDIO',
  AVANZADO: 'AVANZADO',
};

export const OBJETIVO_LABEL: Record<ObjetivoEntrenamiento, string> = {
  TECNICA: 'TÉCNICA',
  CARDIO: 'CARDIO',
  FUERZA: 'FUERZA',
};

export const CATEGORIA_LABEL: Record<CategoriaEjercicio, string> = {
  CALENTAMIENTO: 'CALENTAMIENTO',
  TECNICA: 'GOLPEO',
  DEFENSA: 'DEFENSA',
  PIES: 'JUEGO DE PIES',
  SACO: 'SACO',
  ACONDICIONAMIENTO: 'ACONDICIONAMIENTO',
  CORE: 'CORE',
  ENFRIAMIENTO: 'ENFRIAMIENTO',
};

export const INTENSIDAD_TONE: Record<Intensidad, PillTone> = {
  SUAVE: 'success',
  MODERADA: 'warning',
  ALTA: 'danger',
};

// 125 -> "2:05"
export const formatDuration = (seconds: number): string => {
  const safe = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
};
