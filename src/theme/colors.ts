export const colors = {
  primary: '#FF6B6B',
  primaryDark: '#E85555',
  primarySoft: '#FFE9E9',
  secondary: '#4ECDC4',
  secondaryDark: '#3BAFA7',
  secondarySoft: '#E3F8F6',
  danger: '#FF4458',
  dangerSoft: '#FFE7EA',
  success: '#00C851',
  successSoft: '#E2F8EC',
  superlike: '#FFD700',
  superlikeSoft: '#FFF7D6',
  warning: '#F59E0B',
  warningSoft: '#FEF3D9',

  // Mode accents (Adoption / Lost pet)
  adoption: '#6C63FF',
  adoptionSoft: '#EDEBFF',
  lostPet: '#E53935',
  lostPetSoft: '#FDE9E8',

  background: '#F8F9FA',
  card: '#FFFFFF',
  surfaceSubtle: '#F1F3F5',

  textPrimary: '#1A1A2E',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  textOnPrimary: '#FFFFFF',

  border: '#E5E7EB',
  borderStrong: '#D1D5DB',
  inputBg: '#F3F4F6',

  likeGreen: '#01DF8A',
  nopeRed: '#FF4458',

  senderBubble: '#FF6B6B',
  receiverBubble: '#F3F4F6',
  readTick: '#4FC3F7',

  overlay: 'rgba(0,0,0,0.5)',
  scrim: 'rgba(10,10,20,0.55)',
  gradientStart: 'transparent',
  gradientEnd: 'rgba(0,0,0,0.75)',

  // Brand gradients (use with expo-linear-gradient)
  primaryGradient: ['#FF8A8A', '#FF6B6B', '#F65D7C'] as const,
  premiumGradient: ['#FFD700', '#FFB347'] as const,
  adoptionGradient: ['#8B85FF', '#6C63FF'] as const,

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

export type ColorKey = keyof typeof colors;
