import type { CategoriaEjercicio, Ejercicio, RutinaDelDia } from '@/api/types';

export type StepKind = 'PREPARACION' | 'TRABAJO' | 'DESCANSO';

export interface WorkoutStep {
  kind: StepKind;
  seconds: number;
  /** Ejercicio en curso (en DESCANSO y PREPARACIÓN: el que viene) */
  ejercicio: Ejercicio;
  fase: CategoriaEjercicio;
  faseTitulo: string;
  round: number;
  rounds: number;
  repeticiones: string | null;
}

const PREPARACION_SEG = 10;

// Aplana la rutina en una secuencia lineal de pasos para el temporizador:
// preparación → (trabajo → descanso) por cada round, sin descanso tras el último trabajo.
export function buildWorkoutSteps(rutina: RutinaDelDia): WorkoutStep[] {
  const steps: WorkoutStep[] = [];
  const items = rutina.fases.flatMap((fase) => fase.items.map((item) => ({ ...item, fase: fase.fase, faseTitulo: fase.titulo })));
  if (items.length === 0) return steps;

  const first = items[0];
  steps.push({
    kind: 'PREPARACION',
    seconds: PREPARACION_SEG,
    ejercicio: first.ejercicio,
    fase: first.fase,
    faseTitulo: first.faseTitulo,
    round: 1,
    rounds: first.rounds,
    repeticiones: first.repeticiones,
  });

  items.forEach((item, itemIndex) => {
    for (let round = 1; round <= item.rounds; round += 1) {
      const base = {
        fase: item.fase,
        faseTitulo: item.faseTitulo,
        rounds: item.rounds,
        repeticiones: item.repeticiones,
      };
      steps.push({ ...base, kind: 'TRABAJO', seconds: item.trabajoSeg, ejercicio: item.ejercicio, round });

      const isLastRound = round === item.rounds;
      const next = isLastRound ? items[itemIndex + 1] : item;
      if (!next) continue;

      // El descanso muestra lo que viene: otro round del mismo ejercicio o el siguiente ejercicio.
      steps.push({
        kind: 'DESCANSO',
        seconds: item.descansoSeg,
        ejercicio: next.ejercicio,
        fase: next.fase,
        faseTitulo: next.faseTitulo,
        round: isLastRound ? 1 : round + 1,
        rounds: next.rounds,
        repeticiones: next.repeticiones,
      });
    }
  });

  return steps;
}

export const totalSeconds = (steps: WorkoutStep[]): number => steps.reduce((sum, step) => sum + step.seconds, 0);
