import { Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import type { Ejercicio } from '@/api/types';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';
import { BoxerAnimation } from './animation/BoxerAnimation';
import { CATEGORIA_LABEL } from './labels';

export const openExercise = (id: string) => router.push({ pathname: '/ejercicio/[id]', params: { id } });

// Tarjeta de la biblioteca: figura estática (sin animar para no saturar la lista).
export function ExerciseTile({ ejercicio }: { ejercicio: Ejercicio }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${ejercicio.nombre}, ${CATEGORIA_LABEL[ejercicio.categoria]}`}
      onPress={() => openExercise(ejercicio.id)}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <BoxerAnimation animation={ejercicio.animacion} size={96} playing={false} />
      <Text variant="label" color={colors.gold} style={styles.category} numberOfLines={1}>
        {CATEGORIA_LABEL[ejercicio.categoria]}
      </Text>
      <Text variant="bodyBold" style={styles.name} numberOfLines={2}>
        {ejercicio.nombre}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 4,
    alignItems: 'center',
  },
  pressed: { backgroundColor: colors.surface },
  category: { fontSize: 8, letterSpacing: 1.5 },
  name: { fontSize: 13, lineHeight: 17, textAlign: 'center' },
});
