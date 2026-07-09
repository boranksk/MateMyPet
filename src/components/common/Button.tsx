import React from 'react';
import {
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { colors } from '../../theme/colors';
import { radius, shadow } from '../../theme/spacing';
import { rs } from '../../hooks/useResponsive';
import { PressableScale } from './PressableScale';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
  /** Optional leading icon (e.g. lucide icon). */
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  textStyle,
  accessibilityLabel,
  icon,
}) => {
  const isDisabled = disabled || loading;
  const spinnerColor =
    variant === 'outline' || variant === 'ghost' ? colors.primary : colors.white;

  return (
    <PressableScale
      style={[
        styles.base,
        sizeStyles[size],
        styles[variant],
        !isDisabled && variant === 'primary' && shadow.clayPrimary,
        !isDisabled && variant === 'secondary' && shadow.claySecondary,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.text,
              textSizeStyles[size],
              styles[`${variant}Text` as keyof typeof styles] as TextStyle,
              icon != null && styles.textWithIcon,
              textStyle,
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </PressableScale>
  );
};

const sizeStyles = StyleSheet.create({
  sm: { height: 44, paddingHorizontal: 16, borderRadius: radius.md },
  md: { height: 52, paddingHorizontal: 24, borderRadius: radius.lg },
  lg: { height: 58, paddingHorizontal: 28, borderRadius: radius.lg },
});

const textSizeStyles = StyleSheet.create({
  sm: { fontSize: rs(14) },
  md: { fontSize: rs(16) },
  lg: { fontSize: rs(17) },
});

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 44,
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.secondary },
  outline: { backgroundColor: colors.transparent, borderWidth: 2, borderColor: colors.primary },
  ghost: { backgroundColor: colors.transparent },
  danger: { backgroundColor: colors.danger },
  disabled: { opacity: 0.45 },
  text: { fontWeight: '700' },
  textWithIcon: { marginLeft: 8 },
  primaryText: { color: colors.white },
  secondaryText: { color: colors.white },
  outlineText: { color: colors.primary },
  ghostText: { color: colors.primary },
  dangerText: { color: colors.white },
});
