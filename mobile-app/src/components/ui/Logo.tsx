import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/theme';

// Guante del club (mismo trazo que el logo del login web y los mockups móviles).
export function Logo({ size = 64 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" fill="none" accessibilityLabel="Logo Guante Dorado">
      <Path
        d="M12 8 L28 8 L32 14 L32 26 L28 32 L20 34 L12 32 L8 26 L8 16 Z"
        stroke={colors.gold}
        strokeWidth={1.8}
        fill="none"
      />
      <Circle cx={14} cy={18} r={1.5} fill={colors.gold} />
      <Circle cx={26} cy={18} r={1.5} fill={colors.gold} />
    </Svg>
  );
}
