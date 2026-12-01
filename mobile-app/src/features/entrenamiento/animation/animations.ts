import type { Pose } from './skeleton';

export type PropKind = 'none' | 'comba' | 'saco';

export interface AnimationSpec {
  frames: Pose[];
  /** Duración de un ciclo completo en milisegundos */
  durationMs: number;
  prop: PropKind;
}

// Guardia ortodoxa: base de la que derivan casi todas las poses.
const GUARD: Pose = {
  hx: 60, hy: 70, torso: 170,
  la1: 40, la2: 160, ra1: 20, ra2: 170,
  ll1: 15, ll2: 5, rl1: -20, rl2: -10,
  p: 0,
};

const pose = (overrides: Partial<Pose>, base: Pose = GUARD): Pose => ({ ...base, ...overrides });

const GUARD_LOW = pose({ hy: 71.5, la1: 38, ra1: 22 });
const JAB = pose({ hx: 62, torso: 165, la1: 92, la2: 90, ll1: 18 });
const CROSS = pose({ hx: 63, torso: 158, ra1: 90, ra2: 90, la1: 30, la2: 165, rl1: -14, rl2: -18 });
const HOOK = pose({ hx: 61, torso: 160, la1: 100, la2: 140 });
const UPPER_LOAD = pose({ hy: 75, torso: 160, ra1: 10, ra2: 140, ll1: 30, ll2: -5, rl1: -10, rl2: -25 });
const UPPER_HIT = pose({ hy: 68, torso: 172, ra1: 60, ra2: 175 });
const SLIP = pose({ hx: 63, hy: 74, torso: 150, ll1: 28, ll2: 0, rl1: -12, rl2: -20 });
const ROLL_LOW = pose({ hx: 58, hy: 80, torso: 150, ll1: 40, ll2: -5, rl1: -5, rl2: -35 });
const ROLL_UP = pose({ hx: 63, hy: 73, torso: 165 });
const STEP_FWD = pose({ hx: 66, ll1: 30, ll2: 10, rl1: -10, rl2: -5 });
const STEP_BACK = pose({ hx: 56, ll1: 10, ll2: 0, rl1: -30, rl2: -20 });

// Comba: brazos bajos con las manos a la altura de la cadera.
const ROPE_UP = pose({ hy: 66, torso: 178, la1: 25, la2: 60, ra1: 5, ra2: 55, ll1: 5, ll2: 0, rl1: -5, rl2: 0 });
const ROPE_DOWN = pose({ hy: 70, la1: 25, la2: 60, ra1: 5, ra2: 55, ll1: 10, ll2: -5, rl1: -10, rl2: 5 }, ROPE_UP);

// Rodillas altas
const KNEE_LEAD = pose({ hy: 68, torso: 178, ll1: 90, ll2: 5, rl1: -5, rl2: 0, la1: 20, la2: 170, ra1: 60, ra2: 150 });
const KNEE_REAR = pose({ hy: 68, torso: 178, ll1: 5, ll2: 0, rl1: 90, rl2: 5, la1: 60, la2: 150, ra1: 20, ra2: 170 });

// Estiramiento con brazos arriba
const REACH = pose({ hy: 68, torso: 180, la1: 175, la2: 180, ra1: 185, ra2: 180, ll1: 5, ll2: 0, rl1: -5, rl2: 0 });
const RELAX = pose({ hy: 70, torso: 178, la1: 10, la2: 5, ra1: -5, ra2: 0, ll1: 6, ll2: 0, rl1: -6, rl2: 0 });

// Plancha alta: manos bajo los hombros y piernas extendidas hacia atrás.
const PLANK = pose({ hx: 60, hy: 94.6, torso: 116, la1: 0, la2: 0, ra1: 2, ra2: 0, ll1: -64, ll2: -64, rl1: -62, rl2: -66 });
const PLANK_BREATH = pose({ hy: 93, torso: 115 }, PLANK);
const PUSH_DOWN = pose({ hy: 104, torso: 106, la1: -70, la2: 53, ra1: -66, ra2: 55, ll1: -77, ll2: -77, rl1: -76, rl2: -78 }, PLANK);
const CLIMB_LEAD = pose({ ll1: 60, ll2: -80 }, PLANK);
const CLIMB_REAR = pose({ rl1: 60, rl2: -80 }, PLANK);

// Sentadilla y salto
const SQUAT = pose({ hy: 86, torso: 150, la1: 80, la2: 85, ra1: 75, ra2: 85, ll1: 70, ll2: -10, rl1: 65, rl2: -12 });
const JUMP = pose({ hy: 62, torso: 178, la1: 170, la2: 175, ra1: 175, ra2: 180, ll1: 5, ll2: -5, rl1: -5, rl2: -8 });
const STAND = pose({ hy: 70, torso: 178, la1: 15, la2: 10, ra1: -5, ra2: 0, ll1: 5, ll2: 0, rl1: -5, rl2: 0 });

// Giro ruso: sentado, tronco atrás y manos de un lado a otro.
const SEATED = pose({ hx: 55, hy: 104, torso: 200, ll1: 120, ll2: 30, rl1: 118, rl2: 32 });
const TWIST_A = pose({ la1: 120, la2: 100, ra1: 110, ra2: 95 }, SEATED);
const TWIST_B = pose({ la1: 60, la2: 40, ra1: 50, ra2: 35 }, SEATED);

const spec = (frames: Pose[], durationMs: number, prop: PropKind = 'none'): AnimationSpec => ({ frames, durationMs, prop });

export const ANIMATIONS = {
  guardia: spec([GUARD, GUARD_LOW], 1200),
  jab: spec([GUARD, JAB, GUARD, GUARD_LOW], 1400),
  cross: spec([GUARD, CROSS, GUARD, GUARD_LOW], 1500),
  gancho: spec([GUARD, HOOK, GUARD, GUARD_LOW], 1500),
  uppercut: spec([GUARD, UPPER_LOAD, UPPER_HIT, GUARD], 1600),
  uno_dos: spec([GUARD, JAB, GUARD, CROSS, GUARD, GUARD_LOW], 2100),
  combinacion: spec([GUARD, JAB, GUARD, CROSS, HOOK, GUARD, GUARD_LOW], 2600),
  sombra: spec([GUARD, JAB, GUARD_LOW, STEP_FWD, CROSS, GUARD, SLIP, HOOK, STEP_BACK, GUARD_LOW], 4200),
  slip: spec([GUARD, SLIP, GUARD, GUARD_LOW], 1600),
  roll: spec([GUARD, ROLL_LOW, ROLL_UP, GUARD], 1800),
  pies: spec([GUARD, STEP_FWD, GUARD, STEP_BACK], 2000),
  comba: spec([ROPE_UP, ROPE_DOWN], 500, 'comba'),
  skipping: spec([KNEE_LEAD, KNEE_REAR], 700),
  estiramiento: spec([RELAX, REACH, REACH, RELAX], 4000),
  saco: spec(
    [GUARD, pose({ p: 0 }, JAB), pose({ p: 3 }, GUARD), pose({ p: -1 }, CROSS), pose({ p: 4 }, GUARD), pose({ p: 0 }, GUARD_LOW)],
    2100,
    'saco',
  ),
  burpee: spec([STAND, SQUAT, PLANK, SQUAT, JUMP], 2600),
  escaladores: spec([CLIMB_LEAD, PLANK, CLIMB_REAR, PLANK], 900),
  flexiones: spec([PLANK, PUSH_DOWN], 1600),
  sentadilla: spec([STAND, SQUAT, JUMP], 1800),
  plancha: spec([PLANK, PLANK_BREATH], 2400),
  giro_ruso: spec([TWIST_A, TWIST_B], 1400),
} satisfies Record<string, AnimationSpec>;

export type AnimationKey = keyof typeof ANIMATIONS;

export const getAnimation = (key: string): AnimationSpec =>
  key in ANIMATIONS ? ANIMATIONS[key as AnimationKey] : ANIMATIONS.guardia;
