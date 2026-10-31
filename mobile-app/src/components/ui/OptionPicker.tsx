import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { colors } from '@/theme';
import { Text } from './Text';

export interface PickerOption<T extends string | number> {
  value: T;
  label: string;
}

interface OptionPickerProps<T extends string | number> {
  value: T;
  options: PickerOption<T>[];
  onChange: (value: T) => void;
  accessibilityLabel: string;
}

// Selector compacto tipo "SEPT 26 ▾" que abre una hoja con las opciones.
export function OptionPicker<T extends string | number>({
  value,
  options,
  onChange,
  accessibilityLabel,
}: OptionPickerProps<T>) {
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.value === value);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={() => setOpen(true)}
        style={styles.trigger}
        hitSlop={8}
      >
        <Text variant="label" color={colors.gold}>
          {current?.label}
        </Text>
        <ChevronDown color={colors.gold} size={14} />
      </Pressable>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel="Cerrar selector">
          <View style={styles.sheet}>
            <ScrollView>
              {options.map((option) => {
                const selected = option.value === value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="menuitem"
                    accessibilityState={{ selected }}
                    style={[styles.option, selected && styles.optionSelected]}
                    onPress={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                  >
                    <Text variant="mono" color={selected ? colors.gold : colors.bone}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 32 },
  sheet: { maxHeight: 360, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  option: { paddingVertical: 16, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: colors.border },
  optionSelected: { backgroundColor: colors.surface },
});
