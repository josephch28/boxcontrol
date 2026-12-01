import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { staffService } from '@/api/services';
import type { EstadoSocioFiltro, RegistrarPagoInput, SucursalFiltro } from '@/api/types';

const UNA_HORA_MS = 60 * 60 * 1000;

export const staffKeys = {
  dashboard: (sucursalId: SucursalFiltro) => ['staff', 'dashboard', sucursalId] as const,
  clientes: (q: string, estado: EstadoSocioFiltro, sucursalId: SucursalFiltro) => ['staff', 'clientes', q, estado, sucursalId] as const,
  cliente: (id: number) => ['staff', 'cliente', id] as const,
  pagosCliente: (id: number) => ['staff', 'pagos-cliente', id] as const,
  tipos: ['staff', 'tipos-membresia'] as const,
  sucursales: ['staff', 'sucursales'] as const,
};

// El panel se refresca solo cada minuto mientras está abierto (ingresos en vivo).
export const useDashboard = (sucursalId: SucursalFiltro) =>
  useQuery({
    queryKey: staffKeys.dashboard(sucursalId),
    queryFn: () => staffService.getDashboard(sucursalId),
    refetchInterval: 60_000,
  });

export const useClientes = (q: string, estado: EstadoSocioFiltro, sucursalId: SucursalFiltro) =>
  useQuery({
    queryKey: staffKeys.clientes(q, estado, sucursalId),
    queryFn: () => staffService.getClientes({ q, estado, sucursalId }),
    placeholderData: keepPreviousData,
  });

export const useCliente = (id: number) =>
  useQuery({ queryKey: staffKeys.cliente(id), queryFn: () => staffService.getCliente(id), enabled: Number.isFinite(id) });

export const usePagosCliente = (id: number) =>
  useQuery({ queryKey: staffKeys.pagosCliente(id), queryFn: () => staffService.getPagosCliente(id), enabled: Number.isFinite(id) });

export const useTiposMembresia = () =>
  useQuery({ queryKey: staffKeys.tipos, queryFn: staffService.getTiposMembresia, staleTime: UNA_HORA_MS });

export const useSucursales = () =>
  useQuery({ queryKey: staffKeys.sucursales, queryFn: staffService.getSucursales, staleTime: UNA_HORA_MS });

// Tras un cobro se invalidan el socio, su historial, el listado y el panel.
export const useRegistrarPago = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RegistrarPagoInput) => staffService.registrarPago(input),
    onSuccess: (_, input) => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.cliente(input.clienteId) });
      void queryClient.invalidateQueries({ queryKey: staffKeys.pagosCliente(input.clienteId) });
      void queryClient.invalidateQueries({ queryKey: ['staff', 'clientes'] });
      void queryClient.invalidateQueries({ queryKey: ['staff', 'dashboard'] });
    },
  });
};
