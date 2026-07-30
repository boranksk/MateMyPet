import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Animated } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import ReAnimated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
  SharedValue,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useTranslation } from 'react-i18next';
import { MapPin, PawPrint, CheckCircle } from 'lucide-react-native';
import { Pet } from '../../types/database';
import { StampOverlay } from './StampOverlay';
import { CompatibilityBadge } from '../common/CompatibilityBadge';
import { UrgentBadge } from '../common/UrgentBadge';
import { colors } from '../../theme/colors';
import { shadow } from '../../theme/spacing';
import { rs, wp, isTablet } from '../../hooks/useResponsive';
import { formatAge } from '../../utils/date';
import { formatDistance } from '../../utils/distance';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = Math.min(wp(85), 520);
const CARD_HEIGHT = CARD_WIDTH * 1.35;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;
const ROTATION_RANGE = 15;

interface SwipeCardProps {
  pet: Pet;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onSuperlike: () => void;
  onTap: () => void;
  isTop: boolean;
  distanceKm?: number | null;
  onCompatibilityPress?: () => void;
}

export const SwipeCard: React.FC<SwipeCardProps> = ({
  pet,
  onSwipeLeft,
  onSwipeRight,
  onSuperlike,
  onTap,
  isTop,
  distanceKm = null,
  onCompatibilityPress,
}) => {
  const { t } = useTranslation();
  const translateX = useSharedValue(0);

  // Urgent pulsing border
  const urgentPulse = useRef(new Animated.Value(0.6)).current;
  useEffect(() => {
    if (!pet.is_urgent) return;
    Animated.loop(
      Animated.sequence([
        Animated.timing(urgentPulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(urgentPulse, { toValue: 0.6, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, [pet.is_urgent]);
  const translateY = useSharedValue(0);
  const likeOpacity = useSharedValue(0);
  const nopeOpacity = useSharedValue(0);
  const superlikeOpacity = useSharedValue(0);

  const triggerLeft = () => {
    translateX.value = withSpring(-SCREEN_WIDTH * 1.5, { velocity: 2000 });
    runOnJS(onSwipeLeft)();
  };

  const triggerRight = () => {
    translateX.value = withSpring(SCREEN_WIDTH * 1.5, { velocity: 2000 });
    runOnJS(onSwipeRight)();
  };

  const triggerUp = () => {
    translateY.value = withSpring(-SCREEN_WIDTH * 1.5, { velocity: 2000 });
    runOnJS(onSuperlike)();
  };

  const gesture = Gesture.Pan()
    .enabled(isTop)
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY;

      likeOpacity.value = interpolate(e.translationX, [0, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP);
      nopeOpacity.value = interpolate(e.translationX, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP);
      superlikeOpacity.value = interpolate(e.translationY, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP);
    })
    .onEnd((e) => {
      if (e.translationX > SWIPE_THRESHOLD) {
        triggerRight();
      } else if (e.translationX < -SWIPE_THRESHOLD) {
        triggerLeft();
      } else if (e.translationY < -SWIPE_THRESHOLD) {
        triggerUp();
      } else {
        translateX.value = withSpring(0, { damping: 15 });
        translateY.value = withSpring(0, { damping: 15 });
        likeOpacity.value = withSpring(0);
        nopeOpacity.value = withSpring(0);
        superlikeOpacity.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-ROTATION_RANGE, 0, ROTATION_RANGE],
      Extrapolation.CLAMP
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const photoUrl = pet.photos[0] ?? null;
  const age = formatAge(pet.dob, t);
  const tags = pet.personality_tags.slice(0, 3);

  return (
    <GestureDetector gesture={gesture}>
      <ReAnimated.View style={[styles.card, animatedStyle]}>
        {/* Urgent pulsing border overlay */}
        {pet.is_urgent && (
          <Animated.View
            style={[styles.urgentBorder, { opacity: urgentPulse }]}
            pointerEvents="none"
          />
        )}
        <TouchableOpacity activeOpacity={0.95} onPress={onTap} style={styles.touchable}>
          {photoUrl ? (
            <Image source={{ uri: photoUrl }} style={styles.photo} contentFit="cover" />
          ) : (
            <View style={[styles.photo, styles.photoPlaceholder]} />
          )}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.75)']}
            style={styles.gradient}
          />

          {/* Top-left: urgent badge */}
          {pet.is_urgent && (
            <View style={styles.topLeftBadge}>
              <UrgentBadge size="small" />
            </View>
          )}

          {/* Top-right overlay: compatibility pill */}
          <View style={styles.topRightBadges}>
            <CompatibilityBadge
              targetPet={pet}
              distanceKm={distanceKm}
              onPress={onCompatibilityPress}
            />
          </View>

          <View style={styles.info}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>
                {pet.name}, <Text style={styles.age}>{age}</Text>
              </Text>
              {pet.is_verified && <CheckCircle size={rs(18)} color={colors.secondary} fill={colors.secondary} strokeWidth={0} />}
            </View>
            <View style={styles.breedRow}>
              <PawPrint size={rs(13)} color="rgba(255,255,255,0.85)" strokeWidth={2.25} />
              <Text style={styles.breed}>
                {[
                  pet.breed ? t(`wizard.breeds.${pet.breed}`, { defaultValue: pet.breed }) : null,
                  t(`wizard.${pet.gender}`),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
            </View>
            {distanceKm != null && (
              <View style={styles.distanceRow}>
                <MapPin size={rs(13)} color="rgba(255,255,255,0.85)" strokeWidth={2.25} />
                <Text style={styles.distance}>{formatDistance(distanceKm)}</Text>
              </View>
            )}
            <View style={styles.tags}>
              {tags.map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{t(`wizard.${tag}`)}</Text>
                </View>
              ))}
            </View>
            {pet.bio && (
              <Text style={styles.bio} numberOfLines={2}>{pet.bio}</Text>
            )}
          </View>
          {isTop && (
            <StampOverlay
              likeOpacity={likeOpacity}
              nopeOpacity={nopeOpacity}
              superlikeOpacity={superlikeOpacity}
            />
          )}
        </TouchableOpacity>
      </ReAnimated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.card,
    position: 'absolute',
    ...shadow.strong,
  },
  touchable: { flex: 1 },
  photo: { width: '100%', height: '100%', position: 'absolute' },
  photoPlaceholder: { backgroundColor: colors.inputBg },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  urgentBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#FF4500',
    zIndex: 20,
  },
  topLeftBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    zIndex: 10,
  },
  topRightBadges: {
    position: 'absolute',
    top: 14,
    right: 14,
    alignItems: 'center',
    gap: 8,
    zIndex: 10,
  },
  info: { position: 'absolute', bottom: 20, left: 16, right: 16 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: rs(26), fontWeight: '800', color: colors.white },
  age: { fontSize: rs(22), fontWeight: '600' },
  breedRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  breed: { fontSize: rs(15), color: 'rgba(255,255,255,0.85)' },
  distanceRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  distance: { fontSize: rs(13), color: 'rgba(255,255,255,0.85)' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: { color: colors.white, fontSize: rs(12), fontWeight: '600' },
  bio: { color: 'rgba(255,255,255,0.9)', fontSize: rs(13), lineHeight: rs(18), marginTop: 8 },
});
