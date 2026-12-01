import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { SucursalFiltro } from '@/api/types';
import { useAuth } from './AuthContext';

interface SedeContextValue {
  /** Filtro para consultas: la sede del recepcionista o la elegida por el administrador ('TODAS' por defecto) */
  sucursalId: SucursalFiltro;
  /** Sede concreta para operaciones (cobros, ingresos): nunca 'TODAS' */
  sedeOperativa: number;
  puedeCambiar: boolean;
  setSucursalId: (value: SucursalFiltro) => void;
}

const SedeContext = createContext<SedeContextValue | null>(null);

const SEDE_POR_DEFECTO = 1;

// El recepcionista opera fijo en su sede (el backend también lo impone); el administrador puede cambiarla.
export function SedeProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'ADMINISTRADOR';
  const sedePropia = usuario?.sucursal?.id ?? SEDE_POR_DEFECTO;
  const [seleccion, setSeleccion] = useState<SucursalFiltro>('TODAS');

  const value = useMemo<SedeContextValue>(() => {
    const sucursalId = esAdmin ? seleccion : sedePropia;
    return {
      sucursalId,
      sedeOperativa: typeof sucursalId === 'number' ? sucursalId : sedePropia,
      puedeCambiar: esAdmin,
      setSucursalId: setSeleccion,
    };
  }, [esAdmin, seleccion, sedePropia]);

  return <SedeContext.Provider value={value}>{children}</SedeContext.Provider>;
}

export function useSede(): SedeContextValue {
  const context = useContext(SedeContext);
  if (!context) throw new Error('useSede debe usarse dentro de <SedeProvider>');
  return context;
}
