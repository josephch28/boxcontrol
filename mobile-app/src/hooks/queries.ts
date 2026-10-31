import { useQuery } from '@tanstack/react-query';
import { socioService } from '@/api/services';
import type { TipoContenido } from '@/api/types';

export const queryKeys = {
  carnet: ['carnet'] as const,
  asistencias: (mes: string) => ['asistencias', mes] as const,
  pagos: (anio: number) => ['pagos', anio] as const,
  contenido: (tipo?: TipoContenido) => ['contenido', tipo ?? 'TODOS'] as const,
};

export const useCarnet = () => useQuery({ queryKey: queryKeys.carnet, queryFn: socioService.getCarnet });

export const useAsistencias = (mes: string) =>
  useQuery({ queryKey: queryKeys.asistencias(mes), queryFn: () => socioService.getAsistencias(mes) });

export const usePagos = (anio: number) =>
  useQuery({ queryKey: queryKeys.pagos(anio), queryFn: () => socioService.getPagos(anio) });

export const useContenido = (tipo?: TipoContenido) =>
  useQuery({ queryKey: queryKeys.contenido(tipo), queryFn: () => socioService.getContenido(tipo) });
