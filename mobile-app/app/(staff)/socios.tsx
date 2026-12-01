import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Search, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getErrorMessage } from '@/api/client';
import type { ClienteResumen, EstadoSocioFiltro } from '@/api/types';
import { Avatar } from '@/components/ui/Avatar';
import { Pill } from '@/components/ui/Pill';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { useSede } from '@/context/SedeContext';
import { SedeSelector } from '@/features/staff/SedeSelector';
import { estadoSocio, initialsFrom, planCorto } from '@/features/staff/estadoSocio';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useClientes } from '@/hooks/staffQueries';
import { colors, fonts, layout } from '@/theme';
import { sedeLabel } from '@/utils/format';

const FILTROS: { value: EstadoSocioFiltro; label: string }[] = [
  { value: 'ACTIVOS', label: 'ACTIVOS' },
  { value: 'VENCIDOS', label: 'VENCIDOS' },
  { value: 'NUEVOS', label: 'NUEVOS' },
  { value: 'BAJAS', label: 'BAJAS' },
];

function SocioRow({ socio }: { socio: ClienteResumen }) {
  const estado = estadoSocio(socio);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${socio.nombreCompleto}, ${estado.label}`}
      onPress={() => router.push({ pathname: '/socio/[id]', params: { id: String(socio.id) } })}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <Avatar initials={initialsFrom(socio.nombreCompleto)} size={40} />
      <View style={styles.rowBody}>
        <Text variant="bodyBold" numberOfLines={1}>
          {socio.nombreCompleto}
        </Text>
        <Text variant="caption" numberOfLines={1}>{`C.I. ${socio.cedula} · ${sedeLabel(socio.sucursal)}`}</Text>
        <Text variant="caption" color={colors.subtext} numberOfLines={1}>
          {planCorto(socio.planActual)}
        </Text>
      </View>
      <Pill label={estado.label} tone={estado.tone} />
    </Pressable>
  );
}

export default function SociosScreen() {
  const { sucursalId } = useSede();
  const [texto, setTexto] = useState('');
  const [estado, setEstado] = useState<EstadoSocioFiltro>('ACTIVOS');
  const q = useDebouncedValue(texto.trim());
  const { data, isLoading, error, refetch, isRefetching, isFetching } = useClientes(q, estado, sucursalId);

  const header = (
    <View style={styles.header}>
      <ScreenHeader title="SOCIOS" eyebrow={data ? `${data.length} RESULTADOS` : undefined} />
      <View style={styles.search}>
        <Search color={colors.muted} size={18} />
        <TextInput
          value={texto}
          onChangeText={setTexto}
          placeholder="Nombre, cédula, correo o teléfono"
          placeholderTextColor={colors.muted}
          selectionColor={colors.gold}
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Buscar socio"
          style={styles.input}
        />
        {texto ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Limpiar búsqueda" hitSlop={10} onPress={() => setTexto('')}>
            <X color={colors.muted} size={18} />
          </Pressable>
        ) : null}
      </View>
      <Segmented value={estado} options={FILTROS} onChange={setEstado} />
      <SedeSelector />
      {isFetching && !isLoading ? (
        <Text variant="caption" color={colors.goldMuted}>
          ACTUALIZANDO…
        </Text>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <FlatList
        data={isLoading || error ? [] : data}
        keyExtractor={(socio) => String(socio.id)}
        renderItem={({ item }) => <SocioRow socio={item} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          isLoading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
          ) : (
            <EmptyState message={q ? `Sin resultados para "${q}".` : 'No hay socios en este filtro.'} />
          )
        }
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.gold} colors={[colors.gold]} />}
        initialNumToRender={15}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: layout.screenPadding, paddingTop: 16, paddingBottom: 32 },
  header: { gap: 12, marginBottom: 8 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    paddingHorizontal: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.bone },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowPressed: { backgroundColor: colors.surface },
  rowBody: { flex: 1, gap: 3 },
});
