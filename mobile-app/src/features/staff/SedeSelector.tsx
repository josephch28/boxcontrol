import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SucursalFiltro } from '@/api/types';
import { Segmented } from '@/components/ui/Segmented';
import { Text } from '@/components/ui/Text';
import { useSede } from '@/context/SedeContext';
import { useSucursales } from '@/hooks/staffQueries';
import { colors } from '@/theme';
import { sedeLabel } from '@/utils/format';

// Nombre corto de una sede a partir del catálogo de sucursales ("SEDE NORTE").
export function useNombreSede(id: SucursalFiltro): string {
  const { data } = useSucursales();
  if (id === 'TODAS') return 'TODAS LAS SEDES';
  return sedeLabel(data?.find((s) => s.id === id)?.nombre ?? `Sede ${id}`);
}

// Administrador: elige sede (o todas). Recepcionista: ve su sede fija.
export function SedeSelector() {
  const { sucursalId, puedeCambiar, setSucursalId } = useSede();
  const { data: sucursales } = useSucursales();
  const nombre = useNombreSede(sucursalId);

  const options = useMemo(
    () => [
      { value: 'TODAS', label: 'TODAS' },
      ...(sucursales ?? []).map((s) => ({ value: String(s.id), label: sedeLabel(s.nombre).replace('SEDE ', '') })),
    ],
    [sucursales],
  );

  if (!puedeCambiar) {
    return (
      <View style={styles.fixed}>
        <View style={styles.dot} />
        <Text variant="label" color={colors.gold}>
          {nombre}
        </Text>
      </View>
    );
  }

  return (
    <Segmented
      value={String(sucursalId)}
      options={options}
      onChange={(value) => setSucursalId(value === 'TODAS' ? 'TODAS' : Number(value))}
    />
  );
}

const styles = StyleSheet.create({
  fixed: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold },
});
