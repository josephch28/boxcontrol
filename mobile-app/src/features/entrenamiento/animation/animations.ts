import type { Pose } from './skeleton';

export type PropKind = 'none' | 'comba' | 'saco';

export interface AnimationSpec {
  frames: Pose[];
  /** Duración relativa de cada tramo (fotograma i → i+1, el último vuelve al primero) */
  weights: number[];
  /** Duración de un ciclo completo en milisegundos */
  durationMs: number;
  prop: PropKind;
  /** Vueltas de cuerda por ciclo (solo comba) */
  ropeTurns: number;
  /** Fotograma que representa el ejercicio en miniaturas y listas */
  thumb: number;
}

type Frame = [pose: Pose, weight: number];

const spec = (
  frames: Frame[],
  durationMs: number,
  options: { prop?: PropKind; ropeTurns?: number; thumb?: number } = {},
): AnimationSpec => ({
  frames: frames.map(([pose]) => pose),
  weights: frames.map(([, weight]) => weight),
  durationMs,
  prop: options.prop ?? 'none',
  ropeTurns: options.ropeTurns ?? 1,
  thumb: options.thumb ?? 1,
});

const pose = (overrides: Partial<Pose>, base: Pose): Pose => ({ ...base, ...overrides });

// ── Vista lateral: guardia ortodoxa y golpes ────────────────────────────────
const GUARD: Pose = {
  hx: 60, hy: 70, torso: 170, tilt: -5, sh: 2, hp: 1.5,
  la1: 40, la2: 160, ra1: 20, ra2: 172,
  ll1: 15, ll2: 5, rl1: -20, rl2: -10,
  lf: 90, rf: 80, lg: 1, rg: 1, fl: 0, fr: 0, p: 0,
};
const side = (overrides: Partial<Pose>) => pose(overrides, GUARD);

const BOUNCE = side({ hy: 71.5, la1: 38, ra1: 22, lf: 80, rf: 70 });
const JAB = side({ hx: 62, torso: 166, sh: 5, la1: 90, la2: 90, ll1: 18, rf: 75, fl: 1 });
const JAB_HALF = side({ hx: 61, torso: 168, sh: 3, la1: 65, la2: 130 });
const SHORT_JAB = side({ hx: 61, torso: 167, sh: 4, la1: 82, la2: 92, fl: 0.6 });
const LOOSE_JAB = side({ hx: 61, torso: 168, sh: 4, la1: 85, la2: 98 });
const CROSS = side({ hx: 63, torso: 160, sh: -5, hp: -2, ra1: 90, ra2: 90, la1: 30, la2: 165, rl1: -14, rl2: -30, rf: 55, fr: 1 });
const SHORT_CROSS = side({ hx: 62, torso: 163, sh: -3, hp: -1, ra1: 84, ra2: 92, la1: 32, la2: 165, rf: 60, fr: 0.6 });
const LOOSE_CROSS = side({ hx: 62, torso: 164, sh: -3, ra1: 82, ra2: 98, la1: 32, la2: 165, rf: 62 });
const CROSS_LOAD = side({ hy: 72, torso: 175, sh: 3, hp: 2.5, ll1: 18, ll2: 0, rl1: -22, rl2: -6 });
const HOOK = side({ hx: 62, torso: 160, sh: -5, hp: -1.5, la1: 86, la2: 100, lg: 1.25, lf: 60, fl: 1 });
const UPPER_LOAD = side({ hy: 76, torso: 160, sh: 1, ra1: 15, ra2: 130, ll1: 40, ll2: -18, rl1: -22, rl2: -36 });
const UPPER_HIT = side({ hy: 68, torso: 174, sh: -4, ra1: 65, ra2: 178, rf: 55, fr: 1 });
const LEVEL_LOW = side({ hy: 77, torso: 160, ll1: 42, ll2: -20, rl1: -24, rl2: -38 });
const JAB_BODY = side({ hx: 62, hy: 77, torso: 155, sh: 5, la1: 76, la2: 78, ll1: 42, ll2: -20, rl1: -24, rl2: -38, fl: 1 });
const HIGH_BLOCK = side({ hx: 58, torso: 176, tilt: -12, la1: 55, la2: 175, ra1: 45, ra2: 178, rl1: -24, rl2: -14 });
const STEP_FWD = side({ hx: 64, ll1: 28, ll2: 8, rl1: -14, rl2: -6, rf: 60 });
const STEP_PULLED = side({ hx: 66 });
const STEP_BACK = side({ hx: 62, ll1: 8, ll2: 0, rl1: -32, rl2: -18, lf: 70 });
const PIVOT = side({ hx: 61, sh: 7, hp: 4.5, la1: 30, la2: 165, ra1: 15, ra2: 175, rl1: 2, rl2: -4, ll1: 12, ll2: 4, rf: 90 });
const SQUARED = side({ sh: 6, hp: 4, ll1: 8, ll2: 2, rl1: -8, rl2: -2, rf: 90 });
const SPRINT_L = side({ sh: 7, hp: 4, ll1: 8, ll2: 2, rl1: -8, rl2: -2, rf: 90, la1: 88, la2: 90, fl: 0.5 });
const SPRINT_R = side({ sh: 3, hp: 4, ll1: 8, ll2: 2, rl1: -8, rl2: -2, rf: 90, ra1: 88, ra2: 90, fr: 0.5 });

// Saco: los golpes llegan al borde del saco y le transmiten balanceo (p, en grados).
const BAG_JAB = side({ hx: 63, torso: 166, sh: 5, la1: 90, la2: 90, ll1: 18, rf: 75, fl: 1, p: 2 });
const BAG_CROSS = side({ hx: 61, torso: 161, sh: -4, hp: -2, ra1: 91, ra2: 91, la1: 30, la2: 165, rl1: -14, rl2: -30, rf: 55, fr: 1, p: 4 });
const BAG_HOOK = side({ hx: 66, torso: 160, sh: -5, hp: -1.5, la1: 92, la2: 108, lg: 1.25, lf: 60, fl: 1, p: -5 });

// ── Vista frontal: esquivas, cuerda, movilidad y estiramientos ──────────────
const FRONT: Pose = {
  hx: 60, hy: 70, torso: 180, tilt: 0, sh: 8, hp: 4.5,
  la1: 25, la2: 200, ra1: -25, ra2: 160,
  ll1: 10, ll2: 4, rl1: -10, rl2: -4,
  lf: 90, rf: -90, lg: 1, rg: 1, fl: 0, fr: 0, p: 0,
};
const front = (overrides: Partial<Pose>) => pose(overrides, FRONT);

const F_BOUNCE = front({ hy: 71.5 });
const SLIP_R = front({ hx: 62.5, hy: 73, torso: 167, tilt: -8, la1: 18, la2: 195, ra1: -32, ra2: 155, ll1: 22, ll2: -8, rl1: -24, rl2: 12 });
const SLIP_L = front({ hx: 57.5, hy: 73, torso: 193, tilt: 8, la1: 32, la2: 205, ra1: -18, ra2: 165, ll1: 24, ll2: -12, rl1: -22, rl2: 8 });
const F_CROSS = front({ hx: 61, torso: 176, sh: 6, ra1: 40, ra2: 200, rg: 1.9, fr: 1 });
const F_HOOK_LOAD = front({ hy: 71.5, torso: 183, sh: 8.5, la1: 55, la2: 195, ll1: 12, ll2: 2, lf: 90 });
const F_HOOK = front({ hx: 59, torso: 174, tilt: 4, sh: 5.5, hp: 3, la1: 96, la2: -88, lg: 1.35, fl: 1, ll1: 6, ll2: 6, lf: 60 });
const ROLL_LEFT = front({ hx: 56, hy: 77, torso: 196, tilt: 6, ll1: 45, ll2: -22, rl1: -45, rl2: 22, la1: 35, la2: 210, ra1: -15, ra2: 170 });
const ROLL_DOWN = front({ hx: 60, hy: 81, torso: 180, ll1: 52, ll2: -30, rl1: -52, rl2: 30 });
const ROLL_RIGHT = front({ hx: 63, hy: 75, torso: 168, tilt: -6, ll1: 34, ll2: -14, rl1: -30, rl2: 14, la1: 15, la2: 190, ra1: -35, ra2: 150 });

// Comba: manos a la altura de la cadera, salto corto sobre la punta de los pies.
const ROPE_AIR = front({ hy: 66, sh: 7, hp: 3, la1: 20, la2: 40, ra1: -20, ra2: -40, ll1: 3, ll2: 0, rl1: -3, rl2: 0, lf: 30, rf: -30 });
const ROPE_LAND = front({ hy: 70, sh: 7, hp: 3, la1: 22, la2: 45, ra1: -22, ra2: -45, ll1: 5, ll2: -3, rl1: -5, rl2: 3, lf: 82, rf: -82 });
const ROPE_LEAD_UP = pose({ ll1: 25, ll2: -20, lf: 20 }, ROPE_AIR);
const ROPE_REAR_UP = pose({ rl1: -25, rl2: 20, rf: -20 }, ROPE_AIR);

// Brazos en círculo (movilidad): 0 → 360 grados; el último tramo dura 0 para cerrar el ciclo sin saltos.
const circle = (angle: number, tilt: number) =>
  front({ la1: angle, la2: angle, ra1: -angle, ra2: -angle, tilt, hy: 70 - Math.abs(Math.sin((angle * Math.PI) / 180)) });

const REACH_UP = front({ hy: 69, la1: 172, la2: 176, ra1: -172, ra2: -176, lf: 70, rf: -70 });
const BEND_R = front({ hx: 61, torso: 167, tilt: -6, la1: 160, la2: 165, ra1: -175, ra2: 175 });
const BEND_L = front({ hx: 59, torso: 193, tilt: 6, la1: 175, la2: -175, ra1: -160, ra2: -165 });
const CROSS_BODY = front({ la1: -95, la2: -92, ra1: -15, ra2: 75, tilt: 8 });
const ARMS_DOWN = front({ la1: 8, la2: 4, ra1: -8, ra2: -4 });
const INHALE = front({ hy: 69, torso: 180, tilt: -4, la1: 82, la2: 85, ra1: -82, ra2: -85 });

// ── Ejercicios de suelo y acondicionamiento (vista lateral) ─────────────────
const STAND = side({ torso: 178, tilt: 0, sh: 1, hp: 1, la1: 6, la2: 2, ra1: -6, ra2: -2, ll1: 4, ll2: 0, rl1: -4, rl2: 0, lf: 90, rf: 90 });
const KNEE_LEAD = side({ hy: 68, torso: 178, tilt: 0, ll1: 92, ll2: 5, rl1: -4, rl2: 0, la1: -35, la2: 130, ra1: 50, ra2: 150, lf: 30, rf: 60 });
const KNEE_REAR = side({ hy: 68, torso: 178, tilt: 0, ll1: 4, ll2: 0, rl1: 92, rl2: 5, la1: 50, la2: 150, ra1: -35, ra2: 130, lf: 60, rf: 30 });
const SQUAT_HANDS = side({ hx: 58, hy: 88, torso: 110, tilt: 15, la1: 0, la2: 0, ra1: 3, ra2: 0, ll1: 70, ll2: -38, rl1: 68, rl2: -40, lf: 90, rf: 90 });
const PLANK = side({ hy: 90, torso: 110, tilt: 10, sh: 1, hp: 1, la1: 0, la2: 0, ra1: 3, ra2: 0, ll1: -64, ll2: -64, rl1: -62, rl2: -66, lf: 40, rf: 40 });
const PUSH_DOWN = pose({ hy: 100, torso: 100, la1: -60, la2: 57, ra1: -55, ra2: 60, ll1: -77, ll2: -77, rl1: -76, rl2: -78, lf: 65, rf: 65 }, PLANK);
const PUSH_AIR = pose({ hy: 84, torso: 112, la1: 5, la2: 3, ra1: 8, ra2: 5, ll1: -60, ll2: -60, rl1: -58, rl2: -62 }, PLANK);
const CLIMB_LEAD = pose({ ll1: 50, ll2: -75 }, PLANK);
const CLIMB_REAR = pose({ rl1: 50, rl2: -75 }, PLANK);
const KNEE_TO_ELBOW = pose({ ll1: 75, ll2: -60 }, PLANK);
const JUMP_UP = side({ hy: 59, torso: 178, tilt: 0, la1: 140, la2: 145, ra1: 150, ra2: 155, ll1: 3, ll2: -3, rl1: -3, rl2: -6, lf: 20, rf: 20 });
const SQUAT = side({ hx: 58, hy: 88, torso: 148, tilt: 12, la1: 82, la2: 86, ra1: 78, ra2: 86, ll1: 70, ll2: -38, rl1: 68, rl2: -40, lf: 90, rf: 90 });
const LANDING = side({ hx: 59, hy: 81, torso: 160, tilt: 6, la1: 60, la2: 70, ra1: 55, ra2: 70, ll1: 50, ll2: -22, rl1: 46, rl2: -24, lf: 90, rf: 90 });
const FOREARM_PLANK = side({ hy: 96, torso: 95, tilt: 10, sh: 1, hp: 1, la1: 0, la2: 90, ra1: 3, ra2: 90, ll1: -73, ll2: -73, rl1: -72, rl2: -74, lf: 40, rf: 40 });
const SEATED = side({ hx: 55, hy: 104, torso: 200, tilt: 10, ll1: 120, ll2: 75, rl1: 118, rl2: 78, lf: 120, rf: 120 });
const TWIST_A = pose({ sh: 6, la1: 105, la2: 70, ra1: 115, ra2: 78, lg: 1.3, rg: 1.3 }, SEATED);
const TWIST_B = pose({ sh: -6, la1: 55, la2: 35, ra1: 50, ra2: 30, lg: 0.8, rg: 0.8 }, SEATED);

export const ANIMATIONS = {
  // Genérica (pantallas de estado)
  guardia: spec([[GUARD, 1], [BOUNCE, 1]], 1200, { thumb: 0 }),

  // Calentamiento
  'comba-basica': spec([[ROPE_AIR, 1], [ROPE_LAND, 1]], 520, { prop: 'comba' }),
  'comba-alternada': spec([[ROPE_LEAD_UP, 1], [ROPE_LAND, 1], [ROPE_REAR_UP, 1], [ROPE_LAND, 1]], 1000, { prop: 'comba', ropeTurns: 2, thumb: 0 }),
  skipping: spec([[KNEE_LEAD, 1], [KNEE_REAR, 1]], 650, { thumb: 0 }),
  'movilidad-articular': spec(
    [[circle(0, -8), 1], [circle(90, 0), 1], [circle(180, 8), 1], [circle(270, 0), 1], [circle(360, -8), 0]],
    3600,
    { thumb: 2 },
  ),
  'sombra-suave': spec([[GUARD, 1.4], [LOOSE_JAB, 0.8], [BOUNCE, 1.2], [LOOSE_CROSS, 0.9], [GUARD, 1.4], [STEP_BACK, 1]], 3600),

  // Técnica de golpeo
  'jab-doble': spec([[GUARD, 0.25], [JAB, 0.12], [JAB_HALF, 0.2], [JAB, 0.12], [GUARD, 0.6], [BOUNCE, 0.6]], 1700),
  'uno-dos': spec([[GUARD, 0.25], [JAB, 0.12], [GUARD, 0.18], [CROSS, 0.15], [GUARD, 0.6], [BOUNCE, 0.6]], 1900, { thumb: 3 }),
  'cross-potencia': spec([[GUARD, 0.6], [CROSS_LOAD, 0.25], [CROSS, 0.35], [CROSS, 0.4], [GUARD, 0.8]], 1900, { thumb: 2 }),
  'gancho-zurdo': spec([[FRONT, 0.6], [F_HOOK_LOAD, 0.2], [F_HOOK, 0.35], [F_HOOK, 0.4], [FRONT, 0.8]], 1900, { thumb: 2 }),
  'uppercut-derecho': spec([[GUARD, 0.6], [UPPER_LOAD, 0.25], [UPPER_HIT, 0.35], [UPPER_HIT, 0.4], [GUARD, 0.8]], 1900, { thumb: 2 }),
  'combinacion-1-2-3': spec(
    [[GUARD, 0.3], [JAB, 0.12], [GUARD, 0.15], [CROSS, 0.15], [HOOK, 0.25], [GUARD, 0.5], [STEP_BACK, 0.5], [GUARD, 0.6]],
    2700,
    { thumb: 4 },
  ),
  'jab-al-cuerpo': spec([[GUARD, 0.5], [LEVEL_LOW, 0.2], [JAB_BODY, 0.2], [LEVEL_LOW, 0.4], [GUARD, 0.7]], 1900, { thumb: 2 }),
  'velocidad-manos': spec(
    [[SQUARED, 0.4], [SHORT_JAB, 0.4], [SQUARED, 0.4], [SHORT_CROSS, 0.4], [SQUARED, 0.4], [SHORT_JAB, 0.4], [SQUARED, 0.4], [SHORT_CROSS, 0.4]],
    1300,
  ),

  // Defensa
  'slip-jab': spec([[FRONT, 0.6], [SLIP_R, 0.5], [FRONT, 0.6], [SLIP_L, 0.5], [F_BOUNCE, 0.6]], 2200),
  'roll-bajo-gancho': spec([[FRONT, 0.6], [ROLL_LEFT, 0.5], [ROLL_DOWN, 0.5], [ROLL_RIGHT, 0.5], [FRONT, 0.8]], 2300, { thumb: 2 }),
  'slip-contragolpe': spec([[FRONT, 0.6], [SLIP_R, 0.4], [F_CROSS, 0.25], [F_CROSS, 0.35], [FRONT, 0.8]], 2100, { thumb: 2 }),
  'bloqueo-respuesta': spec([[GUARD, 0.6], [HIGH_BLOCK, 0.4], [HIGH_BLOCK, 0.4], [JAB, 0.15], [GUARD, 0.15], [CROSS, 0.2], [GUARD, 0.8]], 2600),

  // Juego de pies
  'paso-adelante-atras': spec([[GUARD, 0.6], [STEP_FWD, 0.5], [STEP_PULLED, 0.6], [STEP_BACK, 0.5]], 2200),
  'pivote-lateral': spec([[GUARD, 0.8], [PIVOT, 0.6], [PIVOT, 0.6], [GUARD, 0.8]], 2600),
  'sombra-desplazamiento': spec(
    [[GUARD, 0.5], [STEP_FWD, 0.35], [JAB, 0.15], [CROSS, 0.2], [GUARD, 0.4], [STEP_BACK, 0.4], [PIVOT, 0.5], [GUARD, 0.6]],
    3600,
    { thumb: 3 },
  ),

  // Saco
  'saco-volumen': spec(
    [[GUARD, 0.3], [BAG_JAB, 0.15], [GUARD, 0.2], [BAG_CROSS, 0.15], [GUARD, 0.2], [BAG_JAB, 0.15], [BOUNCE, 0.4]],
    1700,
    { prop: 'saco' },
  ),
  'saco-potencia': spec(
    [[GUARD, 0.6], [CROSS_LOAD, 0.25], [pose({ p: 7 }, BAG_CROSS), 0.45], [pose({ p: -3 }, GUARD), 0.5], [pose({ p: -6 }, BAG_HOOK), 0.45], [pose({ p: 2 }, GUARD), 0.7]],
    2600,
    { prop: 'saco', thumb: 2 },
  ),
  'saco-combinaciones': spec(
    [[GUARD, 0.3], [BAG_JAB, 0.15], [GUARD, 0.15], [BAG_CROSS, 0.2], [pose({ p: -4 }, BAG_HOOK), 0.3], [pose({ p: 1 }, STEP_BACK), 0.5], [GUARD, 0.6]],
    2600,
    { prop: 'saco', thumb: 3 },
  ),
  'saco-competencia': spec(
    [
      [GUARD, 0.2], [BAG_JAB, 0.1], [GUARD, 0.1], [BAG_CROSS, 0.12], [GUARD, 0.1], [BAG_JAB, 0.1], [pose({ p: 5 }, BAG_CROSS), 0.15],
      [pose({ p: -2 }, LEVEL_LOW), 0.3], [pose({ p: 3 }, UPPER_HIT), 0.25], [GUARD, 0.4],
    ],
    2600,
    { prop: 'saco', thumb: 3 },
  ),

  // Acondicionamiento
  burpees: spec([[STAND, 0.5], [SQUAT_HANDS, 0.35], [PLANK, 0.5], [SQUAT_HANDS, 0.35], [JUMP_UP, 0.4], [STAND, 0.4]], 2800, { thumb: 2 }),
  escaladores: spec([[CLIMB_LEAD, 1], [PLANK, 0.6], [CLIMB_REAR, 1], [PLANK, 0.6]], 900, { thumb: 0 }),
  flexiones: spec([[PLANK, 1.1], [PUSH_DOWN, 0.7]], 1900, { thumb: 1 }),
  'sentadilla-salto': spec([[STAND, 0.5], [SQUAT, 0.3], [JUMP_UP, 0.4], [LANDING, 0.5]], 2000, { thumb: 1 }),
  'flexiones-explosivas': spec([[PLANK, 0.8], [PUSH_DOWN, 0.3], [PUSH_AIR, 0.4]], 1700, { thumb: 2 }),
  'sprint-golpes': spec([[SPRINT_L, 1], [SPRINT_R, 1]], 380, { thumb: 0 }),

  // Core
  plancha: spec([[FOREARM_PLANK, 1], [pose({ hy: 95.2 }, FOREARM_PLANK), 1]], 3000, { thumb: 0 }),
  'giro-ruso': spec([[TWIST_A, 1], [TWIST_B, 1]], 1500, { thumb: 0 }),
  'plancha-escaladores-lentos': spec([[PLANK, 0.8], [KNEE_TO_ELBOW, 0.6], [KNEE_TO_ELBOW, 0.4], [PLANK, 0.8]], 2600, { thumb: 1 }),

  // Enfriamiento
  'estiramiento-hombros': spec(
    [[ARMS_DOWN, 0.6], [REACH_UP, 0.8], [BEND_R, 0.8], [REACH_UP, 0.6], [BEND_L, 0.8], [ARMS_DOWN, 0.6], [CROSS_BODY, 1.2]],
    9000,
    { thumb: 1 },
  ),
  // Respiración 4-2-6: inhala subiendo los brazos, sostiene, exhala bajándolos.
  'respiracion-recuperacion': spec([[ARMS_DOWN, 4], [INHALE, 2], [INHALE, 6]], 12000, { thumb: 1 }),
} satisfies Record<string, AnimationSpec>;

export type AnimationKey = keyof typeof ANIMATIONS;

export const getAnimation = (key: string): AnimationSpec =>
  key in ANIMATIONS ? ANIMATIONS[key as AnimationKey] : ANIMATIONS.guardia;
