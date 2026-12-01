// Cinemática directa de un boxeador de trazo (vista lateral, mira a la derecha, guardia ortodoxa).
// Ángulos absolutos en grados: 0 = hacia abajo, 90 = adelante (derecha), 180 = arriba, -90 = atrás.
// Las funciones llevan 'worklet' para ejecutarse en el hilo de UI con Reanimated.

export const VIEWBOX = 120;
export const GROUND_Y = 112;

const TORSO = 30;
const NECK = 9;
const UPPER_ARM = 16;
const FOREARM = 15;
const THIGH = 21;
const SHIN = 21;

export interface Pose {
  /** Posición de la cadera */
  hx: number;
  hy: number;
  /** Tronco: de la cadera al cuello */
  torso: number;
  /** Brazo adelantado (lead) y trasero (rear): segmento superior y antebrazo */
  la1: number;
  la2: number;
  ra1: number;
  ra2: number;
  /** Pierna adelantada y trasera: muslo y canilla */
  ll1: number;
  ll2: number;
  rl1: number;
  rl2: number;
  /** Parámetro libre del accesorio: fase de la cuerda (0–1) o balanceo del saco (grados) */
  p: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Joints {
  hip: Point;
  neck: Point;
  head: Point;
  leadElbow: Point;
  leadHand: Point;
  rearElbow: Point;
  rearHand: Point;
  leadKnee: Point;
  leadFoot: Point;
  rearKnee: Point;
  rearFoot: Point;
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
  const leadElbow = step(neck, pose.la1, UPPER_ARM);
  const rearElbow = step(neck, pose.ra1, UPPER_ARM);
  const leadKnee = step(hip, pose.ll1, THIGH);
  const rearKnee = step(hip, pose.rl1, THIGH);

  return {
    hip,
    neck,
    head: step(neck, pose.torso, NECK),
    leadElbow,
    leadHand: step(leadElbow, pose.la2, FOREARM),
    rearElbow,
    rearHand: step(rearElbow, pose.ra2, FOREARM),
    leadKnee,
    leadFoot: step(leadKnee, pose.ll2, SHIN),
    rearKnee,
    rearFoot: step(rearKnee, pose.rl2, SHIN),
    prop: pose.p,
  };
};

const KEYS: (keyof Pose)[] = ['hx', 'hy', 'torso', 'la1', 'la2', 'ra1', 'ra2', 'll1', 'll2', 'rl1', 'rl2', 'p'];

// Interpola los fotogramas en bucle; `progress` va de 0 a 1. Suaviza cada tramo (ease in-out).
export const samplePose = (frames: Pose[], progress: number): Pose => {
  'worklet';
  const count = frames.length;
  const position = (((progress % 1) + 1) % 1) * count;
  const index = Math.floor(position) % count;
  const from = frames[index];
  const to = frames[(index + 1) % count];
  const t = position - Math.floor(position);
  const eased = t * t * (3 - 2 * t);

  const result = { ...from };
  for (let i = 0; i < KEYS.length; i += 1) {
    const key = KEYS[i];
    result[key] = from[key] + (to[key] - from[key]) * eased;
  }
  return result;
};
