import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { Download } from 'lucide-react-native';
import { getErrorMessage } from '@/api/client';
import { BackHeader } from '@/components/ui/BackHeader';
import { DateRow } from '@/components/ui/DateRow';
import { OptionPicker, type PickerOption } from '@/components/ui/OptionPicker';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, QueryState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { shareAccountStatement } from '@/features/pagos/statement';
import { useCarnet, usePagos } from '@/hooks/queries';
import { colors } from '@/theme';
import { formatCurrency, formatDay, formatMonthShort, paymentMethodLabel, sedeLabel } from '@/utils/format';

const YEARS_AVAILABLE = 4;

export default function PagosScreen() {
  const currentYear = new Date().getFullYear();
  const options = useMemo<PickerOption<number>[]>(
    () => Array.from({ length: YEARS_AVAILABLE }, (_, i) => ({ value: currentYear - i, label: String(currentYear - i) })),
    [currentYear],
  );
  const [anio, setAnio] = useState(currentYear);
  const [exporting, setExporting] = useState(false);
  const { data, isLoading, error, refetch, isRefetching } = usePagos(anio);
  const { data: carnet } = useCarnet();

  const handleExport = async () => {
    if (!data || !carnet) return;
    setExporting(true);
    try {
      await shareAccountStatement(carnet.socio, data);
    } catch (err) {
      Alert.alert('No se pudo generar el estado de cuenta', getErrorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <Screen refreshing={isRefetching} onRefresh={() => void refetch()}>
      <BackHeader
        title="MIS PAGOS"
        action={<OptionPicker value={anio} options={options} onChange={setAnio} accessibilityLabel="Seleccionar año" />}
      />

      <QueryState isLoading={isLoading} error={error} errorMessage={error ? getErrorMessage(error) : ''} onRetry={() => void refetch()}>
        {data ? (
          <View>
            <View style={styles.summary}>
              <Text variant="label">{`TOTAL INVERTIDO · ${data.resumen.anio}`}</Text>
              <View style={styles.amountRow}>
                <Text variant="display" color={colors.gold} style={styles.amount}>
                  {formatCurrency(data.resumen.totalInvertido)}
                </Text>
                <Text variant="body" color={colors.muted}>USD</Text>
              </View>
              <View style={styles.summaryMeta}>
                <Text variant="caption">{`${data.resumen.cantidad} PAGOS`}</Text>
                {data.resumen.ultimoPago ? (
                  <Text variant="caption">
                    {`ÚLT: ${formatDay(data.resumen.ultimoPago)}·${formatMonthShort(data.resumen.ultimoPago)}`}
                  </Text>
                ) : null}
              </View>
            </View>

            <Text variant="label" style={styles.section}>
              — HISTORIAL
            </Text>
            {data.data.length === 0 ? (
              <EmptyState message={`No registras pagos en ${data.resumen.anio}.`} />
            ) : (
              data.data.map((pago, index) => (
                <DateRow
                  key={pago.id}
                  isoDate={pago.fechaPago}
                  title={pago.plan.replace(/^Plan\s+/i, '')}
                  subtitle={`${paymentMethodLabel(pago.metodoPago)} · ${sedeLabel(pago.sucursal)}`}
                  trailing={formatCurrency(pago.monto)}
                  highlight={index === 0}
                />
              ))
            )}

            {data.data.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ busy: exporting, disabled: exporting || !carnet }}
                disabled={exporting || !carnet}
                onPress={() => void handleExport()}
                style={({ pressed }) => [styles.download, (pressed || exporting) && styles.downloadPressed]}
              >
                <Download color={colors.gold} size={16} />
                <Text variant="label" color={colors.gold}>
                  {exporting ? 'GENERANDO…' : 'DESCARGAR ESTADO DE CUENTA'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { gap: 8, paddingBottom: 20 },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  amount: { fontSize: 64, lineHeight: 68 },
  summaryMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  section: { marginTop: 8 },
  download: {
    marginTop: 24,
    height: 48,
    borderWidth: 1,
    borderColor: colors.goldMuted,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  downloadPressed: { backgroundColor: colors.surface },
});
