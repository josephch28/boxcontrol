import { useMemo, type ReactNode } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { Pause, Play, SkipForward, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getErrorMessage } from '@/api/client';
import type { RutinaDelDia } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { ErrorState, LoadingState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { BoxerAnimation } from '@/features/entrenamiento/animation/BoxerAnimation';
import { formatDuration } from '@/features/entrenamiento/labels';
import { useWorkoutTimer } from '@/features/entrenamiento/useWorkoutTimer';
import { buildWorkoutSteps, totalSeconds, type StepKind } from '@/features/entrenamiento/workout';
import { useRutinaDelDia } from '@/hooks/queries';
import { colors } from '@/theme';

const KIND_LABEL: Record<StepKind, string> = { PREPARACION: 'PREPÁRATE', TRABAJO: 'TRABAJO', DESCANSO: 'DESCANSO' };
const KIND_COLOR: Record<StepKind, string> = { PREPARACION: colors.warning, TRABAJO: colors.gold, DESCANSO: colors.success };

const leave = () => (router.canGoBack() ? router.back() : router.replace('/rutinas'));

function ControlButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={8} style={({ pressed }) => [styles.control, pressed && styles.controlPressed]}>
      {children}
    </Pressable>
  );
}

function Finished({ rutina, seconds }: { rutina: RutinaDelDia; seconds: number }) {
  return (
    <View style={styles.finished}>
      <BoxerAnimation animation="guardia" size={180} />
      <Text variant="label" color={colors.gold}>
        ¡BUEN TRABAJO!
      </Text>
      <Text variant="display" style={styles.finishedTitle}>
        SESIÓN COMPLETADA
      </Text>
      <Text variant="caption">{`${rutina.titulo} · ${formatDuration(seconds)} MIN · ~${rutina.kcalAprox} KCAL`}</Text>
      <Button title="VOLVER" onPress={leave} style={styles.finishedButton} />
    </View>
  );
}

function Player({ rutina }: { rutina: RutinaDelDia }) {
  useKeepAwake();
  const steps = useMemo(() => buildWorkoutSteps(rutina), [rutina]);
  const total = useMemo(() => totalSeconds(steps), [steps]);
  const { step, remainingSeconds, elapsedSeconds, status, pause, resume, skip } = useWorkoutTimer(steps);

  const confirmExit = () => {
    if (status === 'running') pause();
    Alert.alert('Terminar sesión', '¿Quieres salir? Perderás el progreso de esta sesión.', [
      { text: 'Seguir entrenando', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: leave },
    ]);
  };

  if (status === 'done' || !step) return <Finished rutina={rutina} seconds={elapsedSeconds} />;

  const working = step.kind === 'TRABAJO';
  const accent = KIND_COLOR[step.kind];
  const progress = Math.min(1, elapsedSeconds / total);

  return (
    <View style={styles.player}>
      <View style={styles.topBar}>
        <Text variant="label">{step.faseTitulo.toUpperCase()}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Terminar sesión" hitSlop={12} onPress={confirmExit}>
          <X color={colors.muted} size={24} />
        </Pressable>
      </View>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.center}>
        <Text variant="title" color={accent} style={styles.kind}>
          {KIND_LABEL[step.kind]}
        </Text>
        <Text variant="display" style={styles.clock} accessibilityLabel={`Quedan ${Math.ceil(remainingSeconds)} segundos`}>
          {formatDuration(remainingSeconds)}
        </Text>
        <BoxerAnimation animation={step.ejercicio.animacion} size={220} playing={working && status === 'running'} />
        <Text variant="label" color={colors.muted}>
          {working ? `ROUND ${step.round} / ${step.rounds}` : step.kind === 'DESCANSO' ? 'A CONTINUACIÓN' : 'PRIMER EJERCICIO'}
        </Text>
        <Text variant="title" style={styles.exercise} numberOfLines={2}>
          {step.ejercicio.nombre.toUpperCase()}
        </Text>
        {step.repeticiones ? (
          <Text variant="mono" color={colors.gold}>
            {step.repeticiones.toUpperCase()}
          </Text>
        ) : null}
      </View>

      <View style={styles.controls}>
        <ControlButton label={status === 'paused' ? 'Reanudar' : 'Pausar'} onPress={status === 'paused' ? resume : pause}>
          {status === 'paused' ? <Play color={colors.goldDark} size={28} fill={colors.goldDark} /> : <Pause color={colors.goldDark} size={28} fill={colors.goldDark} />}
        </ControlButton>
        <Pressable accessibilityRole="button" accessibilityLabel="Saltar" onPress={skip} hitSlop={8} style={styles.skip}>
          <SkipForward color={colors.gold} size={22} />
          <Text variant="label" color={colors.gold}>
            SALTAR
          </Text>
        </Pressable>
      </View>
      {status === 'paused' ? (
        <Text variant="label" color={colors.warning} style={styles.paused}>
          EN PAUSA
        </Text>
      ) : null}
    </View>
  );
}

export default function EntrenamientoScreen() {
  const { data, isLoading, error, refetch } = useRutinaDelDia();

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom', 'left', 'right']}>
      {isLoading ? <LoadingState /> : null}
      {error ? <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} /> : null}
      {data ? <Player rutina={data} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  player: { flex: 1, paddingHorizontal: 20, paddingVertical: 12 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  track: { height: 3, backgroundColor: colors.surface, marginTop: 12 },
  bar: { height: '100%', backgroundColor: colors.gold },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  kind: { fontSize: 26, letterSpacing: 4 },
  clock: { fontSize: 88, lineHeight: 92, letterSpacing: 2 },
  exercise: { fontSize: 26, textAlign: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 32, paddingBottom: 8 },
  control: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  controlPressed: { backgroundColor: colors.goldPressed },
  skip: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
  paused: { textAlign: 'center', marginTop: 4 },
  finished: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 },
  finishedTitle: { fontSize: 38, textAlign: 'center' },
  finishedButton: { alignSelf: 'stretch', marginTop: 16 },
});
