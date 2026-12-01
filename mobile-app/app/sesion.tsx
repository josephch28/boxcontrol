import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { getErrorMessage } from '@/api/client';
import type { RutinaDelDia, RutinaItem } from '@/api/types';
import { BackHeader } from '@/components/ui/BackHeader';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Screen } from '@/components/ui/Screen';
import { QueryState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { BoxerAnimation } from '@/features/entrenamiento/animation/BoxerAnimation';
import { openExercise } from '@/features/entrenamiento/ExerciseTile';
import { INTENSIDAD_TONE, NIVEL_LABEL, OBJETIVO_LABEL, formatDuration } from '@/features/entrenamiento/labels';
import { useRutinaDelDia } from '@/hooks/queries';
import { colors } from '@/theme';

const itemSummary = (item: RutinaItem) => {
  const rounds = item.rounds > 1 ? `${item.rounds} × ` : '';
  const rest = item.rounds > 1 ? ` · DESC ${formatDuration(item.descansoSeg)}` : '';
  return `${rounds}${formatDuration(item.trabajoSeg)}${rest}${item.repeticiones ? ` · ${item.repeticiones.toUpperCase()}` : ''}`;
};

function ItemRow({ item }: { item: RutinaItem }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.ejercicio.nombre}: ${itemSummary(item)}`}
      onPress={() => openExercise(item.ejercicio.id)}
      style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
    >
      <BoxerAnimation animation={item.ejercicio.animacion} size={56} playing={false} />
      <View style={styles.itemBody}>
        <Text variant="bodyBold">{item.ejercicio.nombre}</Text>
        <Text variant="caption">{itemSummary(item)}</Text>
      </View>
      <ChevronRight color={colors.muted} size={18} />
    </Pressable>
  );
}

function SessionBody({ rutina }: { rutina: RutinaDelDia }) {
  return (
    <View style={styles.stack}>
      <Text variant="label" color={colors.gold}>
        {`${NIVEL_LABEL[rutina.nivel]} · ${OBJETIVO_LABEL[rutina.objetivo]}`}
      </Text>
      <Text variant="display" style={styles.title}>
        {rutina.titulo}
      </Text>
      <Pill label={`INTENSIDAD ${rutina.intensidad}`} tone={INTENSIDAD_TONE[rutina.intensidad]} />
      <Text variant="body" color={colors.muted}>
        {rutina.motivo}
      </Text>
      <Text variant="caption">{`${rutina.duracionMin} MIN · ${rutina.totalEjercicios} EJERCICIOS · ${rutina.kcalAprox} KCAL`}</Text>

      {rutina.fases.map((fase, index) => (
        <View key={fase.fase} style={styles.phase}>
          <Text variant="label" style={styles.phaseTitle}>
            {`${String(index + 1).padStart(2, '0')} — ${fase.titulo.toUpperCase()}`}
          </Text>
          {fase.items.map((item) => (
            <ItemRow key={item.ejercicio.id} item={item} />
          ))}
        </View>
      ))}

      <Button title="EMPEZAR ENTRENAMIENTO" onPress={() => router.push('/entrenamiento')} style={styles.start} />
    </View>
  );
}

export default function SesionScreen() {
  const { data, isLoading, error, refetch } = useRutinaDelDia();

  return (
    <Screen>
      <BackHeader title="SESIÓN DE HOY" />
      <QueryState isLoading={isLoading} error={error} errorMessage={error ? getErrorMessage(error) : ''} onRetry={() => void refetch()}>
        {data ? <SessionBody rutina={data} /> : null}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 12, alignItems: 'stretch' },
  title: { fontSize: 36, lineHeight: 38, letterSpacing: 1.5 },
  phase: { marginTop: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  phaseTitle: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemPressed: { backgroundColor: colors.surface },
  itemBody: { flex: 1, gap: 4 },
  start: { marginTop: 16 },
});
