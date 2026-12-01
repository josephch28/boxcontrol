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
import { getAnimation, type PropKind } from './animations';
import { GROUND_Y, VIEWBOX, computeJoints, samplePose, type Joints, type Point } from './skeleton';

const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

type PointKey = { [K in keyof Joints]: Joints[K] extends Point ? K : never }[keyof Joints];

const STROKE = 3.2;
const BAG_ANCHOR = { x: 110, y: 4 };
const BAG = { rope: 12, width: 14, height: 62 };

function Segment({ joints, from, to, color }: { joints: SharedValue<Joints>; from: PointKey; to: PointKey; color: string }) {
  const animatedProps = useAnimatedProps(() => {
    const a = joints.value[from];
    const b = joints.value[to];
    return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
  });
  return <AnimatedLine animatedProps={animatedProps} stroke={color} strokeWidth={STROKE} strokeLinecap="round" />;
}

function Dot({ joints, at, r, fill, stroke }: { joints: SharedValue<Joints>; at: PointKey; r: number; fill: string; stroke?: string }) {
  const animatedProps = useAnimatedProps(() => ({ cx: joints.value[at].x, cy: joints.value[at].y }));
  return <AnimatedCircle animatedProps={animatedProps} r={r} fill={fill} stroke={stroke} strokeWidth={stroke ? STROKE : 0} />;
}

// Cuerda: curva entre las manos que pasa bajo los pies (fase 0) y sobre la cabeza (fase 0.5).
function Rope({ joints, progress }: { joints: SharedValue<Joints>; progress: SharedValue<number> }) {
  const animatedProps = useAnimatedProps(() => {
    const { leadHand: a, rearHand: b, head } = joints.value;
    const angle = progress.value * Math.PI * 2;
    const low = GROUND_Y + 3;
    const high = head.y - 14;
    const target = (low + high) / 2 + (Math.cos(angle) * (low - high)) / 2;
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    const cx = midX + Math.sin(angle) * 22;
    const cy = 2 * target - midY;
    return { d: `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}` };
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
  /** Multiplica la velocidad (ej. 1.5 durante el trabajo intenso) */
  speed?: number;
}

export function BoxerAnimation({ animation, size = 160, playing = true, speed = 1 }: BoxerAnimationProps) {
  const spec = getAnimation(animation);
  const reduceMotion = useReducedMotion();
  const animate = playing && !reduceMotion;
  // Fotograma estático representativo: el segundo (ej. el jab extendido).
  const restProgress = spec.frames.length > 1 ? 1 / spec.frames.length : 0;
  const progress = useSharedValue(restProgress);
  const frames = spec.frames;

  useEffect(() => {
    cancelAnimation(progress);
    if (!animate) {
      progress.value = restProgress;
      return undefined;
    }
    progress.value = 0;
    progress.value = withRepeat(
      withTiming(1, { duration: spec.durationMs / speed, easing: Easing.linear }),
      -1,
      false,
    );
    return () => cancelAnimation(progress);
  }, [animate, animation, progress, restProgress, spec.durationMs, speed]);

  const joints = useDerivedValue(() => computeJoints(samplePose(frames, progress.value)), [frames]);

  return (
    <View style={[styles.box, { width: size, height: size }]} accessibilityRole="image" accessibilityLabel={`Animación: ${animation.replace('_', ' ')}`}>
      <Svg width={size} height={size} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
        <Line x1={8} y1={GROUND_Y + 1} x2={VIEWBOX - 8} y2={GROUND_Y + 1} stroke={colors.border} strokeWidth={1.5} />
        {spec.prop === 'saco' ? <HeavyBag joints={joints} /> : null}
        <PropBehind prop={spec.prop} joints={joints} progress={progress} />

        {/* Extremidades traseras primero para dar profundidad */}
        <Segment joints={joints} from="hip" to="rearKnee" color={colors.goldMuted} />
        <Segment joints={joints} from="rearKnee" to="rearFoot" color={colors.goldMuted} />
        <Segment joints={joints} from="neck" to="rearElbow" color={colors.goldMuted} />
        <Segment joints={joints} from="rearElbow" to="rearHand" color={colors.goldMuted} />
        <Dot joints={joints} at="rearHand" r={4.2} fill={colors.goldMuted} />

        <Segment joints={joints} from="hip" to="neck" color={colors.bone} />
        <Dot joints={joints} at="head" r={6.5} fill={colors.bg} stroke={colors.bone} />

        <Segment joints={joints} from="hip" to="leadKnee" color={colors.gold} />
        <Segment joints={joints} from="leadKnee" to="leadFoot" color={colors.gold} />
        <Segment joints={joints} from="neck" to="leadElbow" color={colors.gold} />
        <Segment joints={joints} from="leadElbow" to="leadHand" color={colors.gold} />
        <Dot joints={joints} at="leadHand" r={4.4} fill={colors.gold} />
      </Svg>
    </View>
  );
}

function PropBehind({ prop, joints, progress }: { prop: PropKind; joints: SharedValue<Joints>; progress: SharedValue<number> }) {
  return prop === 'comba' ? <Rope joints={joints} progress={progress} /> : null;
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
});
