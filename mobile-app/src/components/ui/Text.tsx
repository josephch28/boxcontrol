import { Text as RNText, StyleSheet, type TextProps as RNTextProps } from 'react-native';
import { colors, fonts } from '@/theme';

type Variant = 'display' | 'title' | 'body' | 'bodyBold' | 'label' | 'mono' | 'caption';

interface TextProps extends RNTextProps {
  variant?: Variant;
  color?: string;
}

// Tipografía del mockup: Bebas Neue para títulos, Manrope para texto y JetBrains Mono para etiquetas.
export function Text({ variant = 'body', color, style, ...props }: TextProps) {
  return <RNText {...props} style={[styles[variant], color ? { color } : null, style]} />;
}

const styles = StyleSheet.create({
  display: { fontFamily: fonts.display, fontSize: 40, letterSpacing: 3, color: colors.bone },
  title: { fontFamily: fonts.display, fontSize: 24, letterSpacing: 1.5, color: colors.bone },
  body: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.bone },
  bodyBold: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20, color: colors.bone },
  label: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2.5, color: colors.muted },
  mono: { fontFamily: fonts.monoMedium, fontSize: 13, letterSpacing: 1, color: colors.bone },
  caption: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1, color: colors.muted },
});
