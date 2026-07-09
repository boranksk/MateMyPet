import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { Heart, Star, PawPrint, Calendar } from 'lucide-react-native';
import { SuccessStory } from '../../types/database';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;

interface Props {
  story: SuccessStory;
  liked: boolean;
  onLike: () => void;
  onPress: () => void;
}

export const SuccessStoryCard: React.FC<Props> = ({ story, liked, onLike, onPress }) => {
  const { t } = useTranslation();

  const formattedDate = story.birth_date
    ? new Date(story.birth_date).toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      accessibilityLabel={story.title}
      accessibilityRole="button"
      activeOpacity={0.92}
    >
      {story.photos.length > 0 && (
        <Image
          source={{ uri: story.photos[0] }}
          style={styles.photo}
          contentFit="cover"
          accessibilityLabel={story.title}
        />
      )}

      {story.is_featured && (
        <View style={styles.featuredBadge}>
          <Star size={rs(12)} color="#B8860B" fill="#FFD700" strokeWidth={2} />
          <Text style={styles.featuredText}>{t('successStories.featured')}</Text>
        </View>
      )}

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{story.title}</Text>

        {story.description ? (
          <Text style={styles.description} numberOfLines={3}>{story.description}</Text>
        ) : null}

        <View style={styles.metaRow}>
          {formattedDate && (
            <View style={styles.metaItem}>
              <Calendar size={rs(12)} color={colors.textSecondary} strokeWidth={2} />
              <Text style={styles.meta}>{formattedDate}</Text>
            </View>
          )}
          <View style={styles.metaItem}>
            <PawPrint size={rs(12)} color={colors.textSecondary} strokeWidth={2} />
            <Text style={styles.meta}>{story.litter_count} {t('successStories.litterCount')}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              {story.is_approved ? t('successStories.approved') : t('successStories.pending')}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.likeBtn, liked && styles.likeBtnActive]}
            onPress={onLike}
            accessibilityLabel={t('successStories.likes')}
            accessibilityRole="button"
          >
            <Heart
              size={16}
              color={liked ? colors.white : colors.primary}
              fill={liked ? colors.white : 'none'}
            />
            <Text style={[styles.likeCount, liked && styles.likeCountActive]}>
              {story.likes_count}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow.soft,
    alignSelf: 'center',
  },
  photo: {
    width: '100%',
    height: CARD_WIDTH * 0.6,
  },
  featuredBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,215,0,0.95)',
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  featuredText: { fontSize: rs(11), fontWeight: '700', color: '#333' },
  body: { padding: 16, gap: 8 },
  title: { fontSize: rs(17), fontWeight: '800', color: colors.textPrimary },
  description: { fontSize: rs(13), color: colors.textSecondary, lineHeight: rs(19) },
  metaRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meta: { fontSize: rs(12), color: colors.textMuted },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  statusBadge: {
    backgroundColor: `${colors.success}18`,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusText: { fontSize: rs(11), fontWeight: '600', color: colors.success },
  likeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: `${colors.primary}12`,
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  likeBtnActive: { backgroundColor: colors.primary },
  likeCount: { fontSize: rs(13), fontWeight: '600', color: colors.primary },
  likeCountActive: { color: colors.white },
});
