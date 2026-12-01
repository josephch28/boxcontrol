import type { ReactNode } from 'react';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Mail, Phone } from 'lucide-react-native';
import { getErrorMessage } from '@/api/client';
import { recepcionService } from '@/api/services';
import type { ClienteDetalle, PagoHistorial } from '@/api/types';
import { Avatar } from '@/components/ui/Avatar';
import { BackHeader } from '@/components/ui/BackHeader';
import { Button } from '@/components/ui/Button';
import { DateRow } from '@/components/ui/DateRow';
import { Pill } from '@/components/ui/Pill';
import { Screen } from '@/components/ui/Screen';
import { StatTile } from '@/components/ui/StatTile';
import { EmptyState, QueryState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { useSede } from '@/context/SedeContext';
import { estadoSocio, initialsFrom, planCorto } from '@/features/staff/estadoSocio';
import { staffKeys, useCliente, usePagosCliente } from '@/hooks/staffQueries';
import { colors } from '@/theme';
import { formatCardDate, formatCurrency, formatTime, paymentMethodLabel, sedeLabel } from '@/utils/format';

const MAX_ITEMS = 5;

function ContactButton({ icon, label, url }: { icon: ReactNode; label: string; url: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => void Linking.openURL(url).catch(() => Alert.alert('No disponible', 'No se pudo abrir la aplicación.'))}
      style={({ pressed }) => [styles.contact, pressed && styles.contactPressed]}
    >
      {icon}
      <Text variant="label" color={colors.gold}>
        {label}
      </Text>
    </Pressable>
  );
}

function SocioBody({ socio, pagos }: { socio: ClienteDetalle; pagos: PagoHistorial[] | undefined }) {
  const { sedeOperativa, puedeCambiar } = useSede();
  const queryClient = useQueryClient();
  const estado = estadoSocio({ ...socio, estadoUsuario: socio.usuario.estado });
  const activo = socio.usuario.estado === 'ACTIVO';
  const vigente = socio.estadoMembresia === 'ACTIVO';

  // Ingreso manual por cédula (cuando el socio no trae su carnet).
  const ingreso = useMutation({
    mutationFn: () => recepcionService.registrarIngreso({ cedula: socio.cedula }, puedeCambiar ? sedeOperativa : undefined),
    onSuccess: (result) => {
      void Haptics.notificationAsync(result.permitido ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
      Alert.alert(result.permitido ? 'Acceso concedido' : 'Acceso denegado', result.message);
      void queryClient.invalidateQueries({ queryKey: staffKeys.cliente(socio.id) });
      void queryClient.invalidateQueries({ queryKey: ['staff', 'dashboard'] });
    },
    onError: (error) => Alert.alert('No se pudo registrar el ingreso', getErrorMessage(error)),
  });

  const confirmarIngreso = () =>
    Alert.alert('Registrar ingreso', `¿Registrar el ingreso manual de ${socio.nombreCompleto}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Registrar', onPress: () => ingreso.mutate() },
    ]);

  const telefono = socio.usuario.telefono?.replace(/[^\d+]/g, '');

  return (
    <View style={styles.stack}>
      <View style={styles.identity}>
        <Avatar initials={initialsFrom(socio.nombreCompleto)} size={64} />
        <View style={styles.identityText}>
          <Text variant="title" numberOfLines={2}>
            {socio.nombreCompleto.toUpperCase()}
          </Text>
          <Text variant="caption">{`C.I. ${socio.cedula} · ${sedeLabel(socio.sucursalOrigen?.nombre)}`}</Text>
          <Pill label={estado.label} tone={estado.tone} />
        </View>
      </View>

      <View style={styles.tiles}>
        <StatTile label="PLAN" value={planCorto(socio.membresiaActual?.tipoMembresia?.nombre)} footnote={vigente ? 'VIGENTE' : 'SIN PLAN VIGENTE'} />
        <StatTile
          label="VENCE"
          value={socio.membresiaActual ? formatCardDate(socio.membresiaActual.fechaFin) : '—'}
          footnote={vigente ? `${socio.diasRestantes} DÍAS RESTANTES` : socio.venceLabel}
        />
      </View>
      <View style={styles.tiles}>
        <StatTile label="ASISTENCIAS · MES" value={String(socio.estadisticas.asistenciasMes)} footnote={`${socio.estadisticas.asistenciasTotal} EN TOTAL`} />
        <StatTile label="PAGADO · AÑO" value={formatCurrency(socio.estadisticas.totalPagadoAnio)} footnote={`${socio.estadisticas.mesesActivo} MESES ACTIVO`} />
      </View>

      <View style={styles.contacts}>
        {telefono ? <ContactButton icon={<Phone color={colors.gold} size={18} />} label="LLAMAR" url={`tel:${telefono}`} /> : null}
        <ContactButton icon={<Mail color={colors.gold} size={18} />} label="CORREO" url={`mailto:${socio.usuario.email}`} />
      </View>

      <Button
        title={vigente ? 'RENOVAR / COBRAR' : 'REGISTRAR COBRO'}
        disabled={!activo}
        onPress={() => router.push({ pathname: '/cobro/[id]', params: { id: String(socio.id) } })}
      />
      <Button title="REGISTRAR INGRESO" variant="outline" loading={ingreso.isPending} disabled={!activo} onPress={confirmarIngreso} />
      {!activo ? (
        <Text variant="caption" color={colors.muted} style={styles.note}>
          Socio dado de baja: reactívalo desde la plataforma web para cobrar o registrar ingresos.
        </Text>
      ) : null}

      <Text variant="label" style={styles.section}>
        — ÚLTIMOS INGRESOS
      </Text>
      {socio.asistencias.length === 0 ? (
        <EmptyState message="Sin ingresos registrados." />
      ) : (
        socio.asistencias.slice(0, MAX_ITEMS).map((a) => (
          <DateRow
            key={a.id}
            isoDate={a.fechaHora}
            title="Ingreso registrado"
            subtitle={`${sedeLabel(a.sucursal?.nombre)} · ${a.metodo === 'QR_SCAN' ? 'QR' : 'MANUAL'}`}
            trailing={formatTime(a.fechaHora)}
          />
        ))
      )}

      <Text variant="label" style={styles.section}>
        — PAGOS
      </Text>
      {!pagos || pagos.length === 0 ? (
        <EmptyState message="Sin pagos registrados." />
      ) : (
        pagos.slice(0, MAX_ITEMS).map((p) => (
          <DateRow
            key={p.id}
            isoDate={p.fechaPago}
            title={`${planCorto(p.plan)} · ${p.reciboNumero}`}
            subtitle={`${paymentMethodLabel(p.metodoPago)} · ${sedeLabel(p.sucursal)}`}
            trailing={formatCurrency(Number(p.monto))}
          />
        ))
      )}
    </View>
  );
}

export default function SocioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const clienteId = Number(id);
  const { data, isLoading, error, refetch, isRefetching } = useCliente(clienteId);
  const pagos = usePagosCliente(clienteId);

  return (
    <Screen
      refreshing={isRefetching}
      onRefresh={() => {
        void refetch();
        void pagos.refetch();
      }}
    >
      <BackHeader title="SOCIO" />
      <QueryState isLoading={isLoading} error={error} errorMessage={error ? getErrorMessage(error) : ''} onRetry={() => void refetch()}>
        {data ? <SocioBody socio={data} pagos={pagos.data} /> : null}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 12 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 4 },
  identityText: { flex: 1, gap: 6 },
  tiles: { flexDirection: 'row', gap: 12 },
  contacts: { flexDirection: 'row', gap: 12 },
  contact: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contactPressed: { backgroundColor: colors.surface },
  note: { textAlign: 'center' },
  section: { marginTop: 16 },
});
