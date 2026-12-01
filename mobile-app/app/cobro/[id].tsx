import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { CheckCircle2 } from 'lucide-react-native';
import { getErrorMessage } from '@/api/client';
import type { ClienteDetalle, MetodoPago, PagoRegistrado, TipoMembresia } from '@/api/types';
import { BackHeader } from '@/components/ui/BackHeader';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Segmented } from '@/components/ui/Segmented';
import { QueryState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useSede } from '@/context/SedeContext';
import { planCorto } from '@/features/staff/estadoSocio';
import { useCliente, useRegistrarPago, useSucursales, useTiposMembresia } from '@/hooks/staffQueries';
import { colors } from '@/theme';
import { formatCardDate, formatCurrency, sedeLabel } from '@/utils/format';

const METODOS: { value: MetodoPago; label: string }[] = [
  { value: 'EFECTIVO', label: 'EFECTIVO' },
  { value: 'TRANSFERENCIA', label: 'TRANSF.' },
  { value: 'TARJETA', label: 'TARJETA' },
];

function PlanOption({ plan, selected, onPress }: { plan: TipoMembresia; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.plan, selected && styles.planSelected]}
    >
      <View style={styles.planText}>
        <Text variant="bodyBold">{plan.nombre}</Text>
        <Text variant="caption">{`${plan.duracionDias} DÍAS`}</Text>
      </View>
      <Text variant="title" color={selected ? colors.gold : colors.bone}>
        {formatCurrency(Number(plan.precio))}
      </Text>
    </Pressable>
  );
}

function Receipt({ result }: { result: PagoRegistrado }) {
  const { data } = result;
  return (
    <View style={styles.receipt}>
      <CheckCircle2 color={colors.success} size={48} />
      <Text variant="label" color={colors.success}>
        COBRO REGISTRADO
      </Text>
      <Text variant="display" style={styles.receiptNumber}>
        {data.reciboNumero}
      </Text>
      <Text variant="title" style={styles.receiptName}>
        {data.cliente.nombreCompleto.toUpperCase()}
      </Text>
      <Text variant="mono" color={colors.gold}>{`${planCorto(data.membresia.plan)} · ${formatCurrency(Number(data.monto))}`}</Text>
      <Text variant="caption">{`VIGENCIA ${formatCardDate(data.membresia.fechaInicio)} → ${formatCardDate(data.membresia.fechaFin)}`}</Text>
      <Text variant="body" color={colors.muted} style={styles.receiptMessage}>
        {result.message}
      </Text>
      <Button title="LISTO" onPress={() => router.back()} style={styles.receiptButton} />
    </View>
  );
}

function CobroForm({ socio }: { socio: ClienteDetalle }) {
  const { sedeOperativa, puedeCambiar } = useSede();
  const tipos = useTiposMembresia();
  const { data: sucursales } = useSucursales();
  const registrar = useRegistrarPago();

  const planes = useMemo(() => (tipos.data ?? []).filter((t) => t.estado === 'ACTIVA'), [tipos.data]);
  const planActualId = socio.membresiaActual?.tipoMembresia?.id;
  const [planId, setPlanId] = useState<number | null>(null);
  const [metodo, setMetodo] = useState<MetodoPago>('EFECTIVO');
  const [referencia, setReferencia] = useState('');
  const [sedeId, setSedeId] = useState(String(sedeOperativa));
  const [intentoCobro, setIntentoCobro] = useState(false);

  // Por defecto se sugiere renovar el mismo plan que tiene el socio.
  const plan = planes.find((p) => p.id === (planId ?? planActualId)) ?? planes[0];
  const requiereReferencia = metodo !== 'EFECTIVO';
  const faltaReferencia = requiereReferencia && !referencia.trim();
  // El error solo aparece después del primer intento de cobro.
  const referenciaError = intentoCobro && faltaReferencia ? 'Ingresa el número de comprobante' : null;

  if (registrar.data) return <Receipt result={registrar.data} />;

  const cobrar = () => {
    setIntentoCobro(true);
    if (!plan || faltaReferencia) return;
    const monto = Number(plan.precio);
    Alert.alert('Confirmar cobro', `${formatCurrency(monto)} · ${plan.nombre}\n${socio.nombreCompleto}`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cobrar',
        onPress: () =>
          registrar.mutate(
            {
              clienteId: socio.id,
              tipoMembresiaId: plan.id,
              sucursalId: Number(sedeId),
              monto,
              metodoPago: metodo,
              referencia: referencia.trim() || undefined,
            },
            {
              onSuccess: () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
              onError: (error) => Alert.alert('No se pudo registrar el cobro', getErrorMessage(error)),
            },
          ),
      },
    ]);
  };

  return (
    <QueryState isLoading={tipos.isLoading} error={tipos.error} errorMessage={tipos.error ? getErrorMessage(tipos.error) : ''} onRetry={() => void tipos.refetch()}>
      <View style={styles.stack}>
        <View style={styles.socio}>
          <Text variant="label">SOCIO</Text>
          <Text variant="title">{socio.nombreCompleto.toUpperCase()}</Text>
          <Text variant="caption">
            {socio.estadoMembresia === 'ACTIVO'
              ? `PLAN VIGENTE HASTA ${formatCardDate(socio.membresiaActual?.fechaFin ?? '')} · LOS DÍAS RESTANTES SE ACUMULAN`
              : 'SIN PLAN VIGENTE · LA NUEVA VIGENCIA EMPIEZA HOY'}
          </Text>
        </View>

        <Text variant="label" style={styles.section}>
          PLAN
        </Text>
        {planes.map((p) => (
          <PlanOption key={p.id} plan={p} selected={p.id === plan?.id} onPress={() => setPlanId(p.id)} />
        ))}

        <Text variant="label" style={styles.section}>
          MÉTODO DE PAGO
        </Text>
        <Segmented value={metodo} options={METODOS} onChange={setMetodo} />
        {requiereReferencia ? (
          <TextField label="Nº DE COMPROBANTE" value={referencia} onChangeText={setReferencia} error={referenciaError} autoCapitalize="characters" />
        ) : null}

        <Text variant="label" style={styles.section}>
          SEDE DEL COBRO
        </Text>
        {puedeCambiar && sucursales ? (
          <Segmented
            value={sedeId}
            options={sucursales.filter((s) => s.estado === 'ACTIVA').map((s) => ({ value: String(s.id), label: sedeLabel(s.nombre).replace('SEDE ', '') }))}
            onChange={setSedeId}
          />
        ) : (
          <Text variant="mono" color={colors.gold}>
            {sedeLabel(sucursales?.find((s) => s.id === Number(sedeId))?.nombre)}
          </Text>
        )}

        <View style={styles.total}>
          <Text variant="label">TOTAL A COBRAR</Text>
          <Text variant="display" color={colors.gold}>
            {plan ? formatCurrency(Number(plan.precio)) : '—'}
          </Text>
        </View>
        <Button title="COBRAR" loading={registrar.isPending} disabled={!plan} onPress={cobrar} />
      </View>
    </QueryState>
  );
}

export default function CobroScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, error, refetch } = useCliente(Number(id));

  return (
    <Screen>
      <BackHeader title="REGISTRAR COBRO" />
      <QueryState isLoading={isLoading} error={error} errorMessage={error ? getErrorMessage(error) : ''} onRetry={() => void refetch()}>
        {data ? <CobroForm socio={data} /> : null}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 10 },
  socio: { gap: 4, padding: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  section: { marginTop: 12 },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  planSelected: { borderColor: colors.gold, backgroundColor: colors.surface },
  planText: { flex: 1, gap: 4 },
  total: { alignItems: 'center', marginTop: 16, gap: 2 },
  receipt: { alignItems: 'center', gap: 8, paddingVertical: 24 },
  receiptNumber: { fontSize: 44 },
  receiptName: { textAlign: 'center' },
  receiptMessage: { textAlign: 'center', fontSize: 13, marginTop: 4 },
  receiptButton: { alignSelf: 'stretch', marginTop: 16 },
});
