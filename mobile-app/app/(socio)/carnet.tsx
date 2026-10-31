import { StyleSheet, View } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import { getErrorMessage } from '@/api/client';
import type { Carnet } from '@/api/types';
import { Screen } from '@/components/ui/Screen';
import { StatTile } from '@/components/ui/StatTile';
import { QueryState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { useCarnet } from '@/hooks/queries';
import { MembershipCard } from '@/features/carnet/MembershipCard';
import { colors } from '@/theme';
import { formatTime, formatRelativeDay, initials, sedeLabel } from '@/utils/format';

function MembershipNotice({ membresia }: { membresia: Carnet['membresia'] }) {
  const vencida = membresia.estado !== 'ACTIVA';
  if (!vencida && !membresia.porVencer) return null;

  const tone = vencida ? colors.danger : colors.warning;
  const message = vencida
    ? 'Tu membresía no está vigente. Renueva en recepción para volver a ingresar.'
    : membresia.diasRestantes === 0
      ? 'Tu membresía vence hoy. Renueva en recepción.'
      : `Tu membresía vence en ${membresia.diasRestantes} día(s). Renueva en recepción.`;

  return (
    <View style={[styles.notice, { borderLeftColor: tone, backgroundColor: vencida ? colors.dangerBg : colors.warningBg }]} accessibilityRole="alert">
      <AlertTriangle color={tone} size={18} />
      <Text variant="body" color={tone} style={styles.noticeText}>
        {message}
      </Text>
    </View>
  );
}

function CarnetContent({ carnet }: { carnet: Carnet }) {
  const { resumenMes, ultimoIngreso } = carnet;

  return (
    <View style={styles.stack}>
      <MembershipNotice membresia={carnet.membresia} />
      <MembershipCard carnet={carnet} />
      <View style={styles.tiles}>
        <StatTile
          label="ASISTENCIAS · MES"
          value={String(resumenMes.total)}
          suffix={`/ ${resumenMes.meta}`}
          footnote={`${resumenMes.porcentaje}% DE META MENSUAL`}
        />
        <StatTile
          label="ÚLTIMO INGRESO"
          value={ultimoIngreso ? formatRelativeDay(ultimoIngreso.fechaHora) : '—'}
          footnote={ultimoIngreso ? `${formatTime(ultimoIngreso.fechaHora)} · ${sedeLabel(ultimoIngreso.sucursal)}` : 'SIN REGISTROS'}
        />
      </View>
    </View>
  );
}

export default function CarnetScreen() {
  const { data, isLoading, error, refetch, isRefetching } = useCarnet();

  return (
    <Screen refreshing={isRefetching} onRefresh={() => void refetch()}>
      {data ? (
        <View style={styles.header}>
          <View style={styles.greeting}>
            <Text variant="label">— HOLA</Text>
            <Text variant="title" numberOfLines={1}>
              {`${data.socio.nombre} ${data.socio.apellido}`.toUpperCase()}
            </Text>
          </View>
          <View style={styles.avatar}>
            <Text variant="title" color={colors.gold} style={styles.avatarText}>
              {initials(data.socio.nombre, data.socio.apellido)}
            </Text>
          </View>
        </View>
      ) : null}

      <QueryState isLoading={isLoading} error={error} errorMessage={error ? getErrorMessage(error) : ''} onRetry={() => void refetch()}>
        {data ? <CarnetContent carnet={data} /> : null}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  greeting: { flexShrink: 1, gap: 4 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: colors.avatar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 18, letterSpacing: 1 },
  stack: { gap: 16 },
  tiles: { flexDirection: 'row', gap: 12 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderLeftWidth: 2 },
  noticeText: { flex: 1, fontSize: 12, lineHeight: 17 },
});
