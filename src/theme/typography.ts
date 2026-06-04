import { rs } from '../hooks/useResponsive';

export const fontSize = {
  xs: rs(11),
  sm: rs(13),
  base: rs(15),
  md: rs(17),
  lg: rs(20),
  xl: rs(24),
  '2xl': rs(28),
  '3xl': rs(34),
} as const;

export const fontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const lineHeight = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
} as const;
