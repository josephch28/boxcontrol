import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { Text } from './Text';

interface StatTileProps {
  label: string;
  value: string;
  suffix?: string;
  footnote: string;
}

// Tarjeta de métrica rápida (ej. "ASISTENCIAS · MES") del carnet.
export function StatTile({ label, value, suffix, footnote }: StatTileProps) {
  return (
    <View style={styles.tile}>
      <Text variant="label" style={styles.label}>
        {label}
      </Text>
      <Text variant="title" style={styles.value}>
        {value}
        {suffix ? (
          <Text variant="caption" style={styles.suffix}>
            {` ${suffix}`}
          </Text>
        ) : null}
      </Text>
      <Text variant="caption" numberOfLines={1}>
        {footnote}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 6 },
  label: { fontSize: 8, letterSpacing: 2 },
  value: { fontSize: 28 },
  suffix: { fontSize: 11 },
});
