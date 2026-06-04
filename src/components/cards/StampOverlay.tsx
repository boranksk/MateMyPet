import React from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, SharedValue } from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { useTranslation } from 'react-i18next';

interface StampOverlayProps {
  likeOpacity: SharedValue<number>;
  nopeOpacity: SharedValue<number>;
  superlikeOpacity: SharedValue<number>;
}

export const StampOverlay: React.FC<StampOverlayProps> = ({
  likeOpacity,
  nopeOpacity,
  superlikeOpacity,
}) => {
  const { t } = useTranslation();

  const likeStyle = useAnimatedStyle(() => ({ opacity: likeOpacity.value }));
  const nopeStyle = useAnimatedStyle(() => ({ opacity: nopeOpacity.value }));
  const superStyle = useAnimatedStyle(() => ({ opacity: superlikeOpacity.value }));

  return (
    <>
      <Animated.View style={[styles.stamp, styles.likeStamp, likeStyle]}>
        <Text style={[styles.stampText, styles.likeText]}>{t('discover.likeStamp')}</Text>
      </Animated.View>
      <Animated.View style={[styles.stamp, styles.nopeStamp, nopeStyle]}>
        <Text style={[styles.stampText, styles.nopeText]}>{t('discover.nopeStamp')}</Text>
      </Animated.View>
      <Animated.View style={[styles.stamp, styles.superStamp, superStyle]}>
        <Text style={[styles.stampText, styles.superText]}>{t('discover.superlikeStamp')}</Text>
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  stamp: {
    position: 'absolute',
    borderWidth: 4,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    zIndex: 10,
  },
  likeStamp: { top: 48, left: 20, borderColor: colors.likeGreen, transform: [{ rotate: '-15deg' }] },
  nopeStamp: { top: 48, right: 20, borderColor: colors.nopeRed, transform: [{ rotate: '15deg' }] },
  superStamp: { bottom: 80, left: '50%', borderColor: colors.superlike, transform: [{ rotate: '-5deg' }, { translateX: -40 }] },
  stampText: { fontSize: rs(28), fontWeight: '800' },
  likeText: { color: colors.likeGreen },
  nopeText: { color: colors.nopeRed },
  superText: { color: colors.superlike },
});
