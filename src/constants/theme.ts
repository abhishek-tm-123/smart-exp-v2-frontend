/**
 * SmartExp AI Design System Tokens
 *
 * Centralizing colors, typography, spacing, and corner radii here
 * keeps the UI consistent across all screens and components.
 */

export const Colors = {
  bg: '#F2F2F1',
  card: '#FFFFFF',
  line: '#E7E6E4',
  text: '#171717',
  dim: '#777674',
  inactive: '#A5A4A2',
  green: '#DF6846',
  greenDark: '#FCE8E1',
  red: '#D95E43',
  amber: '#E68A53',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const Fonts = {
  regular: 'System',
  bold: 'System',
  mono: 'System',
} as const;

export const Radius = {
  card: 16,
  input: 12,
  pill: 9999,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

