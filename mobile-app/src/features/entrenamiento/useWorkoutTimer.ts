import { useCallback, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import type { WorkoutStep } from './workout';

export type TimerStatus = 'running' | 'paused' | 'done';

const TICK_MS = 200;
const COUNTDOWN_ALERT_SEG = 3;

// Temporizador de rounds basado en la hora de finalización (no acumula desfase aunque el JS se retrase).
export function useWorkoutTimer(steps: WorkoutStep[]) {
  const [index, setIndex] = useState(0);
  const [remainingMs, setRemainingMs] = useState(() => (steps[0]?.seconds ?? 0) * 1000);
  const [status, setStatus] = useState<TimerStatus>(steps.length > 0 ? 'running' : 'done');
  const endAt = useRef(Date.now() + remainingMs);
  const lastAlert = useRef<number | null>(null);

  const goTo = useCallback(
    (next: number) => {
      if (next >= steps.length) {
        setStatus('done');
        setRemainingMs(0);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return;
      }
      const ms = steps[next].seconds * 1000;
      setIndex(next);
      setRemainingMs(ms);
      endAt.current = Date.now() + ms;
      lastAlert.current = null;
      void Haptics.impactAsync(
        steps[next].kind === 'TRABAJO' ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium,
      );
    },
    [steps],
  );

  useEffect(() => {
    if (status !== 'running') return undefined;
    const id = setInterval(() => {
      const left = endAt.current - Date.now();
      if (left <= 0) {
        goTo(index + 1);
        return;
      }
      const seconds = Math.ceil(left / 1000);
      if (seconds <= COUNTDOWN_ALERT_SEG && lastAlert.current !== seconds) {
        lastAlert.current = seconds;
        void Haptics.selectionAsync();
      }
      setRemainingMs(left);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [goTo, index, status]);

  const pause = useCallback(() => {
    setRemainingMs(Math.max(0, endAt.current - Date.now()));
    setStatus('paused');
  }, []);

  const resume = useCallback(() => {
    endAt.current = Date.now() + remainingMs;
    setStatus('running');
  }, [remainingMs]);

  const skip = useCallback(() => {
    goTo(index + 1);
    setStatus((current) => (current === 'paused' ? 'running' : current));
  }, [goTo, index]);

  const elapsedSeconds =
    steps.slice(0, index).reduce((sum, step) => sum + step.seconds, 0) +
    (steps[index] ? steps[index].seconds - remainingMs / 1000 : 0);

  return {
    step: steps[index] as WorkoutStep | undefined,
    nextStep: steps[index + 1],
    index,
    remainingSeconds: remainingMs / 1000,
    elapsedSeconds,
    status,
    pause,
    resume,
    skip,
  };
}
