import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import type { Carnet, EstadoMembresia } from '@/api/types';
import { Pill, type PillTone } from '@/components/ui/Pill';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';
import { formatCardDate, sedeLabel } from '@/utils/format';

const QR_SIZE = 184;

const statusPill = (estado: EstadoMembresia, porVencer: boolean): { label: string; tone: PillTone } => {
  if (estado === 'ACTIVA') return porVencer ? { label: 'POR VENCER', tone: 'warning' } : { label: 'ACTIVA', tone: 'success' };
  if (estado === 'VENCIDA') return { label: 'VENCIDA', tone: 'danger' };
  return { label: 'SIN PLAN', tone: 'neutral' };
};

function InfoCell({ label, value, valueColor, display = false }: { label: string; value: string; valueColor?: string; display?: boolean }) {
  return (
    <View style={styles.cell}>
      <Text variant="label" style={styles.cellLabel}>
        {label}
      </Text>
      <Text variant={display ? 'title' : 'mono'} color={valueColor} style={display ? styles.cellDisplay : undefined} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

// Carnet digital del socio (RF-M02): QR único + estado de la membresía (RF-M04).
export function MembershipCard({ carnet }: { carnet: Carnet }) {
  const { socio, membresia } = carnet;
  const pill = statusPill(membresia.estado, membresia.porVencer);
  const vigente = membresia.estado === 'ACTIVA';

  return (
    <View style={styles.card}>
      <View style={styles.innerBorder} pointerEvents="none" />

      <View style={styles.top}>
        <View style={styles.topText}>
          <Text variant="title" style={styles.brand}>
            GUANTE <Text variant="title" color={colors.gold} style={styles.brand}>DORADO</Text>
          </Text>
          <Text variant="label" style={styles.subBrand} numberOfLines={1}>
            CARNET DE SOCIO · {sedeLabel(socio.sucursal)}
          </Text>
        </View>
        <Pill label={pill.label} tone={pill.tone} />
      </View>

      <View style={styles.qrFrame} accessible accessibilityLabel={`Código QR del carnet ${socio.numeroSocio}`}>
        <QRCode value={socio.codigoQr} size={QR_SIZE} color={colors.bg} backgroundColor={colors.bone} quietZone={4} />
      </View>

      <View style={styles.grid}>
        <InfoCell label="Nº SOCIO" value={socio.numeroSocio} valueColor={colors.gold} />
        <InfoCell label="PLAN" value={(membresia.plan ?? 'SIN PLAN').replace(/^Plan\s+/i, '').toUpperCase()} />
        <InfoCell label="VENCE" value={membresia.fechaFin ? formatCardDate(membresia.fechaFin) : '—'} display />
        <InfoCell
          label="DÍAS RESTANTES"
          value={vigente ? String(membresia.diasRestantes) : '0'}
          valueColor={vigente ? colors.gold : colors.danger}
          display
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#151519', borderWidth: 1, borderColor: colors.goldMuted, padding: 20, gap: 20 },
  innerBorder: {
    ...StyleSheet.absoluteFill,
    margin: 8,
    borderWidth: 0.5,
    borderColor: 'rgba(166,130,45,0.3)',
  },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  topText: { flexShrink: 1, gap: 4 },
  brand: { fontSize: 18, letterSpacing: 3 },
  subBrand: { fontSize: 8, letterSpacing: 2 },
  qrFrame: { alignSelf: 'center', padding: 8, backgroundColor: colors.bone },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  cell: { width: '50%', gap: 4 },
  cellLabel: { fontSize: 8, letterSpacing: 2 },
  cellDisplay: { fontSize: 22, letterSpacing: 2 },
});
