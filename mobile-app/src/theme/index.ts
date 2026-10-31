// Tokens de diseño alineados con la paleta del panel web (tailwind.config.js) y los mockups 10-16.
export const colors = {
  bg: '#0B0B0D',
  tabBar: '#0A0A0C',
  card: '#141418',
  surface: '#1B1B21',
  avatar: '#232329',
  border: '#2A2A31',
  borderStrong: '#3A3A42',
  gold: '#E8B84A',
  goldPressed: '#D4A538',
  goldMuted: '#A6822D',
  goldDark: '#1A1206',
  bone: '#F5EFE0',
  subtext: '#C4C4CC',
  muted: '#A5A5AF', // contraste AAA sobre fondo oscuro (igual que la web)
  success: '#4ADE80',
  successBg: '#0F1F14',
  warning: '#FBBF24',
  warningBg: '#1F1810',
  danger: '#F87171',
  dangerBg: '#2E1818',
} as const;

export const fonts = {
  display: 'BebasNeue_400Regular',
  body: 'Manrope_400Regular',
  bodyMedium: 'Manrope_500Medium',
  bodyBold: 'Manrope_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const layout = {
  screenPadding: 20,
  tabBarHeight: 72,
} as const;
