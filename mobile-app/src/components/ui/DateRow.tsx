import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { formatDay, formatMonthShort } from '@/utils/format';
import { Text } from './Text';

interface DateRowProps {
  isoDate: string;
  title: string;
  subtitle: string;
  trailing?: string;
  trailingColor?: string;
  highlight?: boolean;
}

// Fila de historial: día grande + mes, descripción y dato a la derecha (mockups 12 y 16).
export function DateRow({ isoDate, title, subtitle, trailing, trailingColor, highlight = false }: DateRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.date}>
        <Text variant="title" color={colors.gold} style={styles.day}>
          {formatDay(isoDate)}
        </Text>
        <Text variant="caption">{formatMonthShort(isoDate)}</Text>
      </View>
      <View style={styles.body}>
        <Text variant="bodyBold" style={styles.title}>
          {title}
        </Text>
        <Text variant="caption" numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      {trailing ? (
        <Text variant="mono" color={trailingColor ?? (highlight ? colors.gold : colors.bone)}>
          {trailing}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  date: { width: 44, alignItems: 'center' },
  day: { fontSize: 26, lineHeight: 28 },
  body: { flex: 1, gap: 4 },
  title: { fontSize: 14 },
});
