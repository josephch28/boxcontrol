import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { getErrorMessage } from '@/api/client';
import { DateRow } from '@/components/ui/DateRow';
import { OptionPicker, type PickerOption } from '@/components/ui/OptionPicker';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState, QueryState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { useAsistencias } from '@/hooks/queries';
import { colors } from '@/theme';
import { formatTime, monthKey, monthLabel, recentMonthKeys, sedeLabel } from '@/utils/format';

const MONTHS_AVAILABLE = 12;

export default function HistorialScreen() {
  const options = useMemo<PickerOption<string>[]>(
    () => recentMonthKeys(MONTHS_AVAILABLE).map((key) => ({ value: key, label: monthLabel(key) })),
    [],
  );
  const [mes, setMes] = useState(() => monthKey(new Date()));
  const { data, isLoading, error, refetch, isRefetching } = useAsistencias(mes);

  return (
    <Screen refreshing={isRefetching} onRefresh={() => void refetch()}>
      <ScreenHeader
        title="HISTORIAL"
        action={<OptionPicker value={mes} options={options} onChange={setMes} accessibilityLabel="Seleccionar mes" />}
      />

      <QueryState isLoading={isLoading} error={error} errorMessage={error ? getErrorMessage(error) : ''} onRetry={() => void refetch()}>
        {data ? (
          <View>
            <View style={styles.summary}>
              <Text variant="label">ASISTENCIAS · MES</Text>
              <View style={styles.counter}>
                <Text variant="display" color={colors.gold} style={styles.total}>
                  {data.resumen.total}
                </Text>
                <Text variant="body" color={colors.muted}>{`/ ${data.resumen.meta} META`}</Text>
              </View>
              <View
                style={styles.track}
                accessibilityRole="progressbar"
                accessibilityValue={{ min: 0, max: 100, now: data.resumen.porcentaje }}
              >
                <View style={[styles.bar, { width: `${data.resumen.porcentaje}%` }]} />
              </View>
              <View style={styles.progressText}>
                <Text variant="caption">{`${data.resumen.porcentaje}% CUMPLIDO`}</Text>
                <Text variant="caption">{`${data.resumen.restantes} RESTANTES`}</Text>
              </View>
            </View>

            <Text variant="label" style={styles.section}>
              — RECIENTES
            </Text>
            {data.data.length === 0 ? (
              <EmptyState message="No registras ingresos en este mes." />
            ) : (
              data.data.map((asistencia) => (
                <DateRow
                  key={asistencia.id}
                  isoDate={asistencia.fechaHora}
                  title="Ingreso registrado"
                  subtitle={`${sedeLabel(asistencia.sucursal)} · ${asistencia.metodo === 'QR_SCAN' ? 'QR' : 'RECEPCIÓN'}`}
                  trailing={formatTime(asistencia.fechaHora)}
                />
              ))
            )}
          </View>
        ) : null}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { gap: 8, paddingBottom: 20 },
  counter: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  total: { fontSize: 72, lineHeight: 76 },
  track: { height: 4, backgroundColor: colors.surface, overflow: 'hidden' },
  bar: { height: '100%', backgroundColor: colors.gold },
  progressText: { flexDirection: 'row', justifyContent: 'space-between' },
  section: { marginTop: 8 },
});
