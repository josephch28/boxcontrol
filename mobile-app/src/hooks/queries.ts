import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { socioService } from '@/api/services';
import type { PerfilEntrenamiento, TipoContenido } from '@/api/types';

export const queryKeys = {
  carnet: ['carnet'] as const,
  asistencias: (mes: string) => ['asistencias', mes] as const,
  pagos: (anio: number) => ['pagos', anio] as const,
  contenido: (tipo?: TipoContenido) => ['contenido', tipo ?? 'TODOS'] as const,
  rutinaDelDia: ['rutina-del-dia'] as const,
  ejercicios: ['ejercicios'] as const,
  perfilEntrenamiento: ['perfil-entrenamiento'] as const,
};

const UNA_HORA_MS = 60 * 60 * 1000;

export const useCarnet = () => useQuery({ queryKey: queryKeys.carnet, queryFn: socioService.getCarnet });

export const useAsistencias = (mes: string) =>
  useQuery({ queryKey: queryKeys.asistencias(mes), queryFn: () => socioService.getAsistencias(mes) });

export const usePagos = (anio: number) =>
  useQuery({ queryKey: queryKeys.pagos(anio), queryFn: () => socioService.getPagos(anio) });

export const useContenido = (tipo?: TipoContenido) =>
  useQuery({ queryKey: queryKeys.contenido(tipo), queryFn: () => socioService.getContenido(tipo) });

export const useRutinaDelDia = () => useQuery({ queryKey: queryKeys.rutinaDelDia, queryFn: socioService.getRutinaDelDia });

// El catálogo cambia solo con despliegues del backend: se cachea por una hora.
export const useEjercicios = () =>
  useQuery({ queryKey: queryKeys.ejercicios, queryFn: socioService.getEjercicios, staleTime: UNA_HORA_MS });

export const usePerfilEntrenamiento = () =>
  useQuery({ queryKey: queryKeys.perfilEntrenamiento, queryFn: socioService.getPerfilEntrenamiento });

// Al cambiar nivel u objetivo se regenera la rutina del día.
export const useActualizarPerfilEntrenamiento = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (perfil: PerfilEntrenamiento) => socioService.actualizarPerfilEntrenamiento(perfil),
    onSuccess: (perfil) => {
      queryClient.setQueryData(queryKeys.perfilEntrenamiento, perfil);
      void queryClient.invalidateQueries({ queryKey: queryKeys.rutinaDelDia });
    },
  });
};
