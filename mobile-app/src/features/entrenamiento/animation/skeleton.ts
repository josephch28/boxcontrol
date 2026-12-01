// Cinemática directa de un boxeador de trazo.
// Vista lateral: mira a la derecha en guardia ortodoxa. Vista frontal: mira a la cámara
// (la misma pose sirve para ambas; cambian la apertura de hombros/cadera y los ángulos).
// Ángulos absolutos en grados: 0 = abajo, 90 = derecha, 180 = arriba, -90 = izquierda.
// Las funciones llevan 'worklet' para ejecutarse en el hilo de UI con Reanimated.

export const VIEWBOX = 120;
export const GROUND_Y = 112;

const TORSO = 30;
const NECK = 9;
const UPPER_ARM = 16;
const FOREARM = 15;
const THIGH = 21;
const SHIN = 21;
const FOOT = 6;

export interface Pose {
  /** Centro de la cadera */
  hx: number;
  hy: number;
  /** Tronco (cadera → cuello) e inclinación extra de la cabeza */
  torso: number;
  tilt: number;
  /** Separación de hombros y de cadera, perpendicular al tronco (+ = lado adelantado hacia la derecha) */
  sh: number;
  hp: number;
  /** Brazos adelantado (lead) y trasero (rear): segmento superior y antebrazo */
  la1: number;
  la2: number;
  ra1: number;
  ra2: number;
  /** Piernas: muslo y canilla */
  ll1: number;
  ll2: number;
  rl1: number;
  rl2: number;
  /** Ángulo de cada pie (90 = plano hacia adelante, ~55 = talón levantado) */
  lf: number;
  rf: number;
  /** Escala de cada guante: >1 simula que se acerca a la cámara */
  lg: number;
  rg: number;
  /** Destello de impacto en cada mano (0–1) */
  fl: number;
  fr: number;
  /** Parámetro del accesorio: balanceo del saco en grados */
  p: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Joints {
  hip: Point;
  leadHip: Point;
  rearHip: Point;
  neck: Point;
  leadShoulder: Point;
  rearShoulder: Point;
  head: Point;
  leadElbow: Point;
  leadHand: Point;
  rearElbow: Point;
  rearHand: Point;
  leadKnee: Point;
  leadAnkle: Point;
  leadToe: Point;
  rearKnee: Point;
  rearAnkle: Point;
  rearToe: Point;
  leadGlove: number;
  rearGlove: number;
  leadFlash: number;
  rearFlash: number;
  prop: number;
}

const step = (from: Point, angle: number, length: number): Point => {
  'worklet';
  const rad = (angle * Math.PI) / 180;
  return { x: from.x + Math.sin(rad) * length, y: from.y + Math.cos(rad) * length };
};

export const computeJoints = (pose: Pose): Joints => {
  'worklet';
  const hip = { x: pose.hx, y: pose.hy };
  const neck = step(hip, pose.torso, TORSO);
  // Perpendicular al tronco: con el tronco vertical apunta a la derecha.
  const leadShoulder = step(neck, pose.torso - 90, pose.sh);
  const rearShoulder = step(neck, pose.torso - 90, -pose.sh);
  const leadHip = step(hip, pose.torso - 90, pose.hp);
  const rearHip = step(hip, pose.torso - 90, -pose.hp);

  const leadElbow = step(leadShoulder, pose.la1, UPPER_ARM);
  const rearElbow = step(rearShoulder, pose.ra1, UPPER_ARM);
  const leadKnee = step(leadHip, pose.ll1, THIGH);
  const rearKnee = step(rearHip, pose.rl1, THIGH);
  const leadAnkle = step(leadKnee, pose.ll2, SHIN);
  const rearAnkle = step(rearKnee, pose.rl2, SHIN);

  return {
    hip,
    leadHip,
    rearHip,
    neck,
    leadShoulder,
    rearShoulder,
    head: step(neck, pose.torso + pose.tilt, NECK),
    leadElbow,
    leadHand: step(leadElbow, pose.la2, FOREARM),
    rearElbow,
    rearHand: step(rearElbow, pose.ra2, FOREARM),
    leadKnee,
    leadAnkle,
    leadToe: step(leadAnkle, pose.lf, FOOT),
    rearKnee,
    rearAnkle,
    rearToe: step(rearAnkle, pose.rf, FOOT),
    leadGlove: pose.lg,
    rearGlove: pose.rg,
    leadFlash: pose.fl,
    rearFlash: pose.fr,
    prop: pose.p,
  };
};

const KEYS: (keyof Pose)[] = [
  'hx', 'hy', 'torso', 'tilt', 'sh', 'hp',
  'la1', 'la2', 'ra1', 'ra2', 'll1', 'll2', 'rl1', 'rl2',
  'lf', 'rf', 'lg', 'rg', 'fl', 'fr', 'p',
];

/**
 * Interpola los fotogramas en bucle. `weights[i]` es la duración relativa del tramo i → i+1:
 * los golpes usan tramos cortos (rápidos) y los retornos tramos largos.
 */
export const samplePose = (frames: Pose[], weights: number[], progress: number): Pose => {
  'worklet';
  const count = frames.length;
  let total = 0;
  for (let i = 0; i < count; i += 1) total += weights[i];

  let position = (((progress % 1) + 1) % 1) * total;
  let index = 0;
  while (index < count - 1 && position >= weights[index]) {
    position -= weights[index];
    index += 1;
  }

  const from = frames[index];
  const to = frames[(index + 1) % count];
  const t = weights[index] > 0 ? Math.min(1, position / weights[index]) : 1;
  const eased = t * t * (3 - 2 * t);

  const result = { ...from };
  for (let i = 0; i < KEYS.length; i += 1) {
    const key = KEYS[i];
    result[key] = from[key] + (to[key] - from[key]) * eased;
  }
  return result;
};

/** Progreso (0–1) en el que empieza el fotograma `index`; sirve para elegir el fotograma de las miniaturas. */
export const frameStart = (weights: number[], index: number): number => {
  let total = 0;
  let before = 0;
  for (let i = 0; i < weights.length; i += 1) {
    if (i < index) before += weights[i];
    total += weights[i];
  }
  return total > 0 ? before / total : 0;
};
