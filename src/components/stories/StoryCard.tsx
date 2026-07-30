import React, { useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  Animated,
} from 'react-native';
import { Image } from 'expo-image';
import { Heart } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { PetStory } from '../../types/database';
import { StoryActions } from './StoryActions';
import { PetAvatar } from '../common/PetAvatar';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';

const { width, height } = Dimensions.get('window');

interface Props {
  story: PetStory;
  liked: boolean;
  onLike: () => void;
  onShare: () => void;
}

export const StoryCard: React.FC<Props> = ({ story, liked, onLike, onShare }) => {
  const { t } = useTranslation();
  const heartScale = useRef(new Animated.Value(0)).current;
  const heartOpacity = useRef(new Animated.Value(0)).current;
  const lastTapRef = useRef<number>(0);

  const showHeartAnimation = useCallback(() => {
    heartScale.setValue(0.3);
    heartOpacity.setValue(1);
    Animated.parallel([
      Animated.spring(heartScale, { toValue: 1, useNativeDriver: true, damping: 6 }),
      Animated.sequence([
        Animated.delay(500),
        Animated.timing(heartOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]),
    ]).start();
  }, [heartScale, heartOpacity]);

  const handleDoubleTap = useCallback(() => {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      if (!liked) {
        onLike();
      }
      showHeartAnimation();
    }
    lastTapRef.current = now;
  }, [liked, onLike, showHeartAnimation]);

  const pet = (story as PetStory & { pet?: { name: string; photos: string[]; owner?: { display_name: string | null } } }).pet;

  return (
    <TouchableWithoutFeedback onPress={handleDoubleTap}>
      <View style={styles.container}>
        {/* Media */}
        <Image
          source={{ uri: story.media_url }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          accessibilityLabel={story.caption ?? 'Story'}
        />

        {/* Dark gradient overlay at top + bottom */}
        <View style={styles.gradientTop} />
        <View style={styles.gradientBottom} />

        {/* Pet info top-left */}
        <View style={styles.petInfo}>
          {pet && (
            <PetAvatar
              uri={pet.photos?.[0] ?? null}
              name={pet.name}
              size={40}
            />
          )}
          <View style={styles.petTextGroup}>
            <View style={styles.petNameRow}>
              {pet && <Text style={styles.petName}>{pet.name}</Text>}
              <View style={styles.followBtn}>
                <Text style={styles.followBtnText}>{t('stories.follow')}</Text>
              </View>
            </View>
            <Text style={styles.timeAgo}>
              {[pet?.owner?.display_name, formatRelativeTime(story.created_at)].filter(Boolean).join(' · ')}
            </Text>
          </View>
          {story.is_permanent ? null : (
            <View style={styles.tempBadge}>
              <Text style={styles.tempBadgeText}>24h</Text>
            </View>
          )}
        </View>

        {/* Caption bottom */}
        {story.caption ? (
          <View style={styles.captionContainer}>
            <Text style={styles.caption} numberOfLines={3}>{story.caption}</Text>
          </View>
        ) : null}

        {/* Actions right side */}
        <StoryActions
          liked={liked}
          likesCount={story.likes_count}
          viewsCount={story.views_count}
          onLike={onLike}
          onShare={onShare}
        />

        {/* Double-tap heart animation */}
        <Animated.View
          style={[
            styles.heartBurst,
            { transform: [{ scale: heartScale }], opacity: heartOpacity },
          ]}
          pointerEvents="none"
        >
          <Heart size={rs(88)} color={colors.primary} fill={colors.primary} strokeWidth={1.5} />
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
};

const formatRelativeTime = (isoString: string): string => {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}d`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}s`;
  return `${Math.floor(hours / 24)}g`;
};

const styles = StyleSheet.create({
  container: {
    width,
    height,
    backgroundColor: colors.textPrimary,
    position: 'relative',
  },
  gradientTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  gradientBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 180,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  petInfo: {
    position: 'absolute',
    top: 56,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  petTextGroup: { gap: 1 },
  petNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  petName: { fontSize: rs(15), fontWeight: '700', color: colors.white },
  followBtn: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.white,
  },
  followBtnText: { fontSize: rs(11), fontWeight: '700', color: colors.white },
  timeAgo: { fontSize: rs(12), color: 'rgba(255,255,255,0.75)' },
  tempBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tempBadgeText: { fontSize: rs(11), color: colors.white, fontWeight: '600' },
  captionContainer: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 72,
  },
  caption: { fontSize: rs(14), color: colors.white, lineHeight: rs(20) },
  heartBurst: {
    position: 'absolute',
    top: '40%',
    left: '40%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
