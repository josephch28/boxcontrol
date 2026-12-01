import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { Text } from './Text';

interface SegmentedProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
}

// Selector de opciones excluyentes en una sola fila (ej. objetivo de entrenamiento).
export function Segmented<T extends string>({ value, options, onChange, disabled = false }: SegmentedProps<T>) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            onPress={() => !selected && onChange(option.value)}
            style={[styles.option, selected && styles.selected]}
          >
            <Text variant="label" color={selected ? colors.goldDark : colors.muted} style={styles.label}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderWidth: 1, borderColor: colors.border },
  option: { flex: 1, height: 36, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: colors.gold },
  label: { fontSize: 9 },
});
