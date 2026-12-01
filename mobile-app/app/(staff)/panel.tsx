import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ScanLine, Search } from 'lucide-react-native';
import { getErrorMessage } from '@/api/client';
import type { DashboardMetrics } from '@/api/types';
import { Avatar } from '@/components/ui/Avatar';
import { Pill } from '@/components/ui/Pill';
import { Screen } from '@/components/ui/Screen';
import { StatTile } from '@/components/ui/StatTile';
import { EmptyState, QueryState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/context/AuthContext';
import { useSede } from '@/context/SedeContext';
import { SedeSelector } from '@/features/staff/SedeSelector';
import { planCorto } from '@/features/staff/estadoSocio';
import { useDashboard } from '@/hooks/staffQueries';
import { colors } from '@/theme';
import { initials, sedeLabel } from '@/utils/format';

const openSocio = (id: number) => router.push({ pathname: '/socio/[id]', params: { id: String(id) } });

function QuickAction({ icon, label, onPress }: { icon: ReactNode; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}>
      {icon}
      <Text variant="label" color={colors.gold}>
        {label}
      </Text>
    </Pressable>
  );
}

function PanelBody({ data }: { data: DashboardMetrics }) {
  const { kpis, porVencerLista, checkInsEnVivo } = data;
  const aforo = kpis.asistenciasHoy.desglose.map((s) => `${sedeLabel(s.nombre).replace('SEDE ', '')} ${s.aforo}`).join(' · ');

  return (
    <View style={styles.stack}>
      <View style={styles.tiles}>
        <StatTile label="SOCIOS ACTIVOS" value={String(kpis.sociosActivos.total)} footnote="CON PLAN VIGENTE" />
        <StatTile label="POR VENCER · 7D" value={String(kpis.porVencer.total)} footnote="GESTIONAR COBRO" />
      </View>
      <View style={styles.tiles}>
        <StatTile label="INGRESOS · MES" value={kpis.ingresosMes.total} footnote={`HOY ${kpis.ingresosHoy.total}`} />
        <StatTile label="ASISTENCIAS HOY" value={String(kpis.asistenciasHoy.total)} footnote={`AFORO ${aforo}`} />
      </View>

      <View style={styles.actions}>
        <QuickAction icon={<ScanLine color={colors.gold} size={20} />} label="ESCANEAR QR" onPress={() => router.navigate('/escaner')} />
        <QuickAction icon={<Search color={colors.gold} size={20} />} label="BUSCAR SOCIO" onPress={() => router.navigate('/socios')} />
      </View>

      <Text variant="label" style={styles.section}>
        — POR VENCER
      </Text>
      {porVencerLista.length === 0 ? (
        <EmptyState message="Ninguna membresía vence en los próximos 7 días." />
      ) : (
        porVencerLista.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`${item.nombre}, vence ${item.urgencia}`}
            onPress={() => openSocio(item.clienteId)}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
          >
            <Avatar initials={item.iniciales} size={38} />
            <View style={styles.rowBody}>
              <Text variant="bodyBold" numberOfLines={1}>
                {item.nombre}
              </Text>
              <Text variant="caption" numberOfLines={1}>{`${planCorto(item.plan)} · ${sedeLabel(item.sucursal)}`}</Text>
            </View>
            <Pill label={item.urgencia} tone={item.diasRestantes <= 1 ? 'danger' : 'warning'} />
          </Pressable>
        ))
      )}

      <Text variant="label" style={styles.section}>
        — INGRESOS RECIENTES
      </Text>
      {checkInsEnVivo.length === 0 ? (
        <EmptyState message="Aún no hay ingresos registrados hoy." />
      ) : (
        checkInsEnVivo.slice(0, 8).map((ingreso) => (
          <View key={ingreso.id} style={styles.row}>
            <Text variant="mono" color={colors.gold} style={styles.hour}>
              {ingreso.hora.toUpperCase()}
            </Text>
            <View style={styles.rowBody}>
              <Text variant="bodyBold" numberOfLines={1}>
                {ingreso.socio}
              </Text>
              <Text variant="caption" numberOfLines={1}>
                {`${sedeLabel(ingreso.sucursal)} · ${ingreso.metodo === 'QR_SCAN' ? 'QR' : 'MANUAL'}`}
              </Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}

export default function PanelScreen() {
  const { usuario } = useAuth();
  const { sucursalId } = useSede();
  const { data, isLoading, error, refetch, isRefetching } = useDashboard(sucursalId);

  return (
    <Screen refreshing={isRefetching} onRefresh={() => void refetch()}>
      <View style={styles.header}>
        <View style={styles.greeting}>
          <Text variant="label">{`— ${usuario?.rol === 'ADMINISTRADOR' ? 'ADMINISTRACIÓN' : 'RECEPCIÓN'}`}</Text>
          <Text variant="title" numberOfLines={1}>
            {`HOLA, ${usuario?.nombre ?? ''}`.toUpperCase()}
          </Text>
        </View>
        {usuario ? <Avatar initials={initials(usuario.nombre, usuario.apellido)} /> : null}
      </View>

      <View style={styles.sede}>
        <SedeSelector />
      </View>

      <QueryState isLoading={isLoading} error={error} errorMessage={error ? getErrorMessage(error) : ''} onRetry={() => void refetch()}>
        {data ? <PanelBody data={data} /> : null}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  greeting: { flexShrink: 1, gap: 4 },
  sede: { marginBottom: 16 },
  stack: { gap: 12 },
  tiles: { flexDirection: 'row', gap: 12 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 4 },
  action: {
    flex: 1,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.goldMuted,
  },
  actionPressed: { backgroundColor: colors.surface },
  section: { marginTop: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowPressed: { backgroundColor: colors.surface },
  rowBody: { flex: 1, gap: 4 },
  hour: { width: 76, fontSize: 11 },
});
