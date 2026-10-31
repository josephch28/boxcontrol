import { StyleSheet, View } from 'react-native';
import { CheckCircle2, WifiOff, XCircle } from 'lucide-react-native';
import type { CheckInResponse } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';
import { formatCardDate, formatTime } from '@/utils/format';

interface ScanResultPanelProps {
  result?: CheckInResponse;
  errorMessage?: string;
  onNext: () => void;
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text variant="label" style={styles.detailLabel}>
        {label}
      </Text>
      <Text variant="mono" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

// Resultado del control de acceso: autorizado (verde), denegado (rojo) o error de conexión.
export function ScanResultPanel({ result, errorMessage, onNext }: ScanResultPanelProps) {
  if (!result) {
    return (
      <View style={[styles.panel, { borderTopColor: colors.warning }]} accessibilityLiveRegion="assertive">
        <WifiOff color={colors.warning} size={36} />
        <Text variant="title" color={colors.warning}>
          NO SE PUDO VALIDAR
        </Text>
        <Text variant="body" color={colors.muted} style={styles.message}>
          {errorMessage}
        </Text>
        <Button title="REINTENTAR" onPress={onNext} style={styles.button} />
      </View>
    );
  }

  const allowed = result.permitido;
  const tone = allowed ? colors.success : colors.danger;
  const socio = result.data?.socio ?? result.socio;

  return (
    <View style={[styles.panel, { borderTopColor: tone }]} accessibilityLiveRegion="assertive">
      {allowed ? <CheckCircle2 color={tone} size={40} /> : <XCircle color={tone} size={40} />}
      <Text variant="display" color={tone} style={styles.verdict}>
        {allowed ? 'ACCESO CONCEDIDO' : 'ACCESO DENEGADO'}
      </Text>
      {socio ? (
        <Text variant="title" style={styles.name} numberOfLines={1}>
          {socio.nombreCompleto.toUpperCase()}
        </Text>
      ) : null}
      <Text variant="body" color={colors.muted} style={styles.message}>
        {result.message}
      </Text>

      {allowed && socio ? (
        <View style={styles.details}>
          {socio.plan ? <Detail label="PLAN" value={socio.plan.replace(/^Plan\s+/i, '').toUpperCase()} /> : null}
          {socio.diasRestantes !== undefined ? <Detail label="DÍAS RESTANTES" value={String(socio.diasRestantes)} /> : null}
          {socio.fechaVence ? <Detail label="VENCE" value={formatCardDate(socio.fechaVence)} /> : null}
          {result.data ? <Detail label="HORA" value={formatTime(result.data.fechaHora)} /> : null}
        </View>
      ) : null}

      <Button title="ESCANEAR OTRO" onPress={onNext} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.card,
    borderTopWidth: 3,
    paddingHorizontal: 24,
    paddingVertical: 24,
    alignItems: 'center',
    gap: 10,
  },
  verdict: { fontSize: 32 },
  name: { fontSize: 22, textAlign: 'center' },
  message: { textAlign: 'center', fontSize: 13 },
  details: { flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'stretch', rowGap: 12, marginTop: 4 },
  detail: { width: '50%', gap: 4 },
  detailLabel: { fontSize: 8, letterSpacing: 2 },
  button: { alignSelf: 'stretch', marginTop: 8 },
});
