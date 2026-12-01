import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { Text } from './Text';

export type PillTone = 'success' | 'warning' | 'danger' | 'neutral';

const tones: Record<PillTone, { fg: string; bg: string; border: string }> = {
  success: { fg: colors.success, bg: colors.successBg, border: 'rgba(74,222,128,0.4)' },
  warning: { fg: colors.warning, bg: colors.warningBg, border: 'rgba(251,191,36,0.4)' },
  danger: { fg: colors.danger, bg: colors.dangerBg, border: 'rgba(248,113,113,0.4)' },
  neutral: { fg: colors.muted, bg: colors.surface, border: colors.border },
};

export function Pill({ label, tone = 'neutral' }: { label: string; tone?: PillTone }) {
  const { fg, bg, border } = tones[tone];
  return (
    <View style={[styles.pill, { backgroundColor: bg, borderColor: border }]}>
      <View style={[styles.dot, { backgroundColor: fg }]} />
      <Text variant="label" color={fg} style={styles.text}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, height: 24, borderWidth: 1 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 9 },
});
