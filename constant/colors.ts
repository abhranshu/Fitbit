// ─── Brand Colors ────────────────────────────────────────────────────────────

export const Colors = {
  // Primary
  primary: '#00B0FF',
  primaryLight: '#40C8FF',
  primaryDark: '#007BB5',

  // Accent
  accent: '#00E5A0',
  accentLight: '#33FFBD',
  accentDark: '#00B07A',

  // Warning / Energy
  warning: '#FFB020',
  warningLight: '#FFCB5C',
  danger: '#FF4D6A',
  dangerLight: '#FF8099',

  // Backgrounds
  background: '#0D0D12',
  surface: '#161622',
  surfaceAlt: '#1E1E2E',
  card: '#1A1A28',
  cardBorder: '#2A2A3E',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0B8',
  textMuted: '#5A5A78',
  textInverse: '#0D0D12',

  // Gradients (used as array pairs)
  gradientPrimary: ['#00B0FF', '#00E5A0'] as [string, string],
  gradientEnergy: ['#FF4D6A', '#FFB020'] as [string, string],
  gradientDark: ['#161622', '#0D0D12'] as [string, string],
  gradientPurple: ['#7B5CF0', '#00B0FF'] as [string, string],

  // Tab bar
  tabActive: '#00B0FF',
  tabInactive: '#5A5A78',
  tabBackground: '#12121C',

  // Charts
  chartLine: '#00B0FF',
  chartFill: 'rgba(0, 176, 255, 0.15)',
  chartGrid: '#2A2A3E',
} as const;

export type ColorKey = keyof typeof Colors;
