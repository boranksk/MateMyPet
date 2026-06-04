export const colors = {
  primary: '#FF6B6B',
  secondary: '#4ECDC4',
  danger: '#FF4458',
  success: '#00C851',
  superlike: '#FFD700',

  background: '#F8F9FA',
  card: '#FFFFFF',

  textPrimary: '#1A1A2E',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',

  border: '#E5E7EB',
  inputBg: '#F3F4F6',

  likeGreen: '#01DF8A',
  nopeRed: '#FF4458',

  senderBubble: '#FF6B6B',
  receiverBubble: '#F3F4F6',

  overlay: 'rgba(0,0,0,0.5)',
  gradientStart: 'transparent',
  gradientEnd: 'rgba(0,0,0,0.75)',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

export type ColorKey = keyof typeof colors;
