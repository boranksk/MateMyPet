import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const breakpoints = {
  sm: 360,
  md: 414,
  lg: 768,
  xl: 1024,
} as const;

export const isTablet = width >= breakpoints.lg;
export const deviceType: 'phone' | 'tablet' = isTablet ? 'tablet' : 'phone';

export const wp = (percent: number): number => (width * percent) / 100;
export const hp = (percent: number): number => (height * percent) / 100;

const scale = width / 390;
export const rs = (size: number): number => Math.round(size * Math.min(scale, 1.3));

const useResponsive = () => ({
  deviceType,
  isTablet,
  wp,
  hp,
  rs,
  breakpoints,
  screenWidth: width,
  screenHeight: height,
});

export default useResponsive;
