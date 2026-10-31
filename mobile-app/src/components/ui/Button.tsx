import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';
import { colors } from '@/theme';
import { Text } from './Text';

interface ButtonProps extends Omit<PressableProps, 'children'> {
  title: string;
  loading?: boolean;
  variant?: 'primary' | 'outline';
}

export function Button({ title, loading = false, variant = 'primary', disabled, style, ...props }: ButtonProps) {
  const inactive = disabled || loading;
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      style={(state) => [
        styles.base,
        isPrimary ? styles.primary : styles.outline,
        state.pressed && (isPrimary ? styles.primaryPressed : styles.outlinePressed),
        inactive && styles.inactive,
        typeof style === 'function' ? style(state) : style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.goldDark : colors.gold} />
      ) : (
        <Text variant="title" color={isPrimary ? colors.goldDark : colors.gold} style={styles.title}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { height: 56, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: colors.gold },
  primaryPressed: { backgroundColor: colors.goldPressed },
  outline: { borderWidth: 1, borderColor: colors.goldMuted },
  outlinePressed: { backgroundColor: colors.surface },
  inactive: { opacity: 0.55 },
  title: { fontSize: 20, letterSpacing: 3 },
});
