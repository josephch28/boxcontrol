import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { colors } from '@/theme';
import { getAnimation } from './animations';
import { GROUND_Y, VIEWBOX, computeJoints, frameStart, samplePose, type Joints, type Point } from './skeleton';

const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

type PointKey = { [K in keyof Joints]: Joints[K] extends Point ? K : never }[keyof Joints];
type Side = 'lead' | 'rear';

const STROKE = 3.2;
const GLOVE_RADIUS = 4.6;
const BAG_ANCHOR = { x: 111, y: 4 };
const BAG = { rope: 12, width: 14, height: 62 };

function Segment({ joints, from, to, color, width = STROKE }: { joints: SharedValue<Joints>; from: PointKey; to: PointKey; color: string; width?: number }) {
  const animatedProps = useAnimatedProps(() => {
    const a = joints.value[from];
    const b = joints.value[to];
    return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
  });
  return <AnimatedLine animatedProps={animatedProps} stroke={color} strokeWidth={width} strokeLinecap="round" />;
}

function Head({ joints }: { joints: SharedValue<Joints> }) {
  const animatedProps = useAnimatedProps(() => ({ cx: joints.value.head.x, cy: joints.value.head.y }));
  return <AnimatedCircle animatedProps={animatedProps} r={6.5} fill={colors.bg} stroke={colors.bone} strokeWidth={STROKE} />;
}

// Guante: su tamaño cambia con la profundidad (golpes hacia la cámara en vista frontal).
function Glove({ joints, side, color }: { joints: SharedValue<Joints>; side: Side; color: string }) {
  const animatedProps = useAnimatedProps(() => {
    const hand = side === 'lead' ? joints.value.leadHand : joints.value.rearHand;
    const scale = side === 'lead' ? joints.value.leadGlove : joints.value.rearGlove;
    return { cx: hand.x, cy: hand.y, r: GLOVE_RADIUS * scale };
  });
  return <AnimatedCircle animatedProps={animatedProps} fill={color} />;
}

// Destello de impacto: rayos alrededor del guante que aparecen en el instante del golpe.
function ImpactFlash({ joints, side }: { joints: SharedValue<Joints>; side: Side }) {
  const animatedProps = useAnimatedProps(() => {
    const hand = side === 'lead' ? joints.value.leadHand : joints.value.rearHand;
    const intensity = side === 'lead' ? joints.value.leadFlash : joints.value.rearFlash;
    const inner = 7;
    const outer = 7 + 5 * intensity;
    let d = '';
    for (let i = 0; i < 6; i += 1) {
      const angle = (i * Math.PI) / 3 + Math.PI / 6;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      d += `M ${hand.x + cos * inner} ${hand.y + sin * inner} L ${hand.x + cos * outer} ${hand.y + sin * outer} `;
    }
    return { d, strokeOpacity: intensity };
  });
  return <AnimatedPath animatedProps={animatedProps} stroke={colors.bone} strokeWidth={1.6} strokeLinecap="round" />;
}

// Cuerda: curva entre las manos que pasa bajo los pies (fase 0) y sobre la cabeza (fase 0.5).
function Rope({ joints, progress, turns }: { joints: SharedValue<Joints>; progress: SharedValue<number>; turns: number }) {
  const animatedProps = useAnimatedProps(() => {
    const { leadHand: a, rearHand: b, head } = joints.value;
    const angle = progress.value * turns * Math.PI * 2;
    const low = GROUND_Y + 3;
    const high = head.y - 14;
    const target = (low + high) / 2 + (Math.cos(angle) * (low - high)) / 2;
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    return { d: `M ${a.x} ${a.y} Q ${midX} ${2 * target - midY} ${b.x} ${b.y}` };
  });
  return <AnimatedPath animatedProps={animatedProps} stroke={colors.bone} strokeWidth={1.4} fill="none" />;
}

// Saco colgante que se balancea según el parámetro `p` (grados) de la pose.
function HeavyBag({ joints }: { joints: SharedValue<Joints> }) {
  const ropeProps = useAnimatedProps(() => {
    const rad = (joints.value.prop * Math.PI) / 180;
    const top = { x: BAG_ANCHOR.x - Math.sin(rad) * BAG.rope, y: BAG_ANCHOR.y + Math.cos(rad) * BAG.rope };
    return { d: `M ${BAG_ANCHOR.x} ${BAG_ANCHOR.y} L ${top.x} ${top.y}` };
  });
  const bagProps = useAnimatedProps(() => {
    const rad = (joints.value.prop * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const rotate = (dx: number, dy: number) =>
      `${BAG_ANCHOR.x + dx * cos - dy * sin} ${BAG_ANCHOR.y + dx * sin + dy * cos}`;
    const half = BAG.width / 2;
    const top = BAG.rope;
    const bottom = BAG.rope + BAG.height;
    return { d: `M ${rotate(-half, top)} L ${rotate(half, top)} L ${rotate(half, bottom)} L ${rotate(-half, bottom)} Z` };
  });
  return (
    <>
      <AnimatedPath animatedProps={ropeProps} stroke={colors.muted} strokeWidth={1.2} />
      <AnimatedPath animatedProps={bagProps} fill={colors.surface} stroke={colors.borderStrong} strokeWidth={1.5} />
    </>
  );
}

interface BoxerAnimationProps {
  /** Clave de animación definida en el catálogo del backend */
  animation: string;
  size?: number;
  /** false muestra un fotograma fijo (miniaturas y listas) */
  playing?: boolean;
  /** Multiplica la velocidad */
  speed?: number;
}

export function BoxerAnimation({ animation, size = 160, playing = true, speed = 1 }: BoxerAnimationProps) {
  const spec = getAnimation(animation);
  const reduceMotion = useReducedMotion();
  const animate = playing && !reduceMotion;
  const restProgress = frameStart(spec.weights, spec.thumb);
  const progress = useSharedValue(restProgress);
  const { frames, weights } = spec;

  useEffect(() => {
    cancelAnimation(progress);
    if (!animate) {
      progress.value = restProgress;
      return undefined;
    }
    progress.value = 0;
    progress.value = withRepeat(withTiming(1, { duration: spec.durationMs / speed, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(progress);
  }, [animate, animation, progress, restProgress, spec.durationMs, speed]);

  const joints = useDerivedValue(() => computeJoints(samplePose(frames, weights, progress.value)), [frames, weights]);

  return (
    <View
      style={[styles.box, { width: size, height: size }]}
      accessibilityRole="image"
      accessibilityLabel={`Animación del ejercicio ${animation.replace(/-/g, ' ')}`}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
        <Line x1={8} y1={GROUND_Y + 1} x2={VIEWBOX - 8} y2={GROUND_Y + 1} stroke={colors.border} strokeWidth={1.5} />
        {spec.prop === 'saco' ? <HeavyBag joints={joints} /> : null}
        {spec.prop === 'comba' ? <Rope joints={joints} progress={progress} turns={spec.ropeTurns} /> : null}

        {/* Lado trasero primero (más tenue) para dar profundidad */}
        <Segment joints={joints} from="rearHip" to="rearKnee" color={colors.goldMuted} />
        <Segment joints={joints} from="rearKnee" to="rearAnkle" color={colors.goldMuted} />
        <Segment joints={joints} from="rearAnkle" to="rearToe" color={colors.goldMuted} width={2.6} />
        <Segment joints={joints} from="rearShoulder" to="rearElbow" color={colors.goldMuted} />
        <Segment joints={joints} from="rearElbow" to="rearHand" color={colors.goldMuted} />
        <Glove joints={joints} side="rear" color={colors.goldMuted} />

        <Segment joints={joints} from="rearHip" to="leadHip" color={colors.bone} />
        <Segment joints={joints} from="hip" to="neck" color={colors.bone} />
        <Segment joints={joints} from="rearShoulder" to="leadShoulder" color={colors.bone} />
        <Head joints={joints} />

        <Segment joints={joints} from="leadHip" to="leadKnee" color={colors.gold} />
        <Segment joints={joints} from="leadKnee" to="leadAnkle" color={colors.gold} />
        <Segment joints={joints} from="leadAnkle" to="leadToe" color={colors.gold} width={2.6} />
        <Segment joints={joints} from="leadShoulder" to="leadElbow" color={colors.gold} />
        <Segment joints={joints} from="leadElbow" to="leadHand" color={colors.gold} />
        <Glove joints={joints} side="lead" color={colors.gold} />

        <ImpactFlash joints={joints} side="lead" />
        <ImpactFlash joints={joints} side="rear" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
});
