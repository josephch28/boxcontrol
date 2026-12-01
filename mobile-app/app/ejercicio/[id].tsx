import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { getErrorMessage } from '@/api/client';
import type { Ejercicio } from '@/api/types';
import { BackHeader } from '@/components/ui/BackHeader';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, QueryState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { BoxerAnimation } from '@/features/entrenamiento/animation/BoxerAnimation';
import { CATEGORIA_LABEL, NIVEL_LABEL } from '@/features/entrenamiento/labels';
import { useEjercicios } from '@/hooks/queries';
import { colors } from '@/theme';

function ExerciseBody({ ejercicio }: { ejercicio: Ejercicio }) {
  return (
    <View style={styles.stack}>
      <View style={styles.stage}>
        <BoxerAnimation animation={ejercicio.animacion} size={240} />
      </View>

      <Text variant="label" color={colors.gold}>
        {`${CATEGORIA_LABEL[ejercicio.categoria]} · ${NIVEL_LABEL[ejercicio.nivel]}`}
      </Text>
      <Text variant="display" style={styles.title}>
        {ejercicio.nombre.toUpperCase()}
      </Text>
      <Text variant="body" color={colors.muted}>
        {ejercicio.descripcion}
      </Text>
      {ejercicio.repeticiones ? (
        <Text variant="mono" color={colors.gold}>
          {ejercicio.repeticiones.toUpperCase()}
        </Text>
      ) : null}

      <View style={styles.chips}>
        {ejercicio.musculos.map((musculo) => (
          <View key={musculo} style={styles.chip}>
            <Text variant="caption">{musculo.toUpperCase()}</Text>
          </View>
        ))}
      </View>

      <Text variant="label" style={styles.section}>
        — CÓMO SE HACE
      </Text>
      {ejercicio.pasos.map((paso, index) => (
        <View key={paso} style={styles.step}>
          <Text variant="title" color={colors.gold} style={styles.stepNumber}>
            {String(index + 1).padStart(2, '0')}
          </Text>
          <Text variant="body" style={styles.stepText}>
            {paso}
          </Text>
        </View>
      ))}

      <Text variant="label" style={styles.section}>
        — ERRORES COMUNES
      </Text>
      {ejercicio.errores.map((error) => (
        <View key={error} style={styles.error}>
          <Text variant="body" color={colors.danger}>
            ✕
          </Text>
          <Text variant="body" color={colors.subtext} style={styles.stepText}>
            {error}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function EjercicioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, error, refetch } = useEjercicios();
  const ejercicio = data?.find((item) => item.id === id);

  return (
    <Screen>
      <BackHeader title="EJERCICIO" />
      <QueryState isLoading={isLoading} error={error} errorMessage={error ? getErrorMessage(error) : ''} onRetry={() => void refetch()}>
        {ejercicio ? <ExerciseBody ejercicio={ejercicio} /> : <EmptyState message="Este ejercicio ya no está disponible." />}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 12 },
  stage: { alignItems: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, paddingVertical: 8 },
  title: { fontSize: 34, lineHeight: 36, letterSpacing: 1.5 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 10, paddingVertical: 6 },
  section: { marginTop: 12 },
  step: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  stepNumber: { fontSize: 22, lineHeight: 24, width: 28 },
  stepText: { flex: 1 },
  error: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
});
