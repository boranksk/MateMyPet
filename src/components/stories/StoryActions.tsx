import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Heart, Share2, Eye } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';

interface Props {
  liked: boolean;
  likesCount: number;
  viewsCount: number;
  onLike: () => void;
  onShare: () => void;
}

export const StoryActions: React.FC<Props> = ({
  liked,
  likesCount,
  viewsCount,
  onLike,
  onShare,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.action}
        onPress={onLike}
        accessibilityLabel={t('stories.likes')}
        accessibilityRole="button"
      >
        <Heart
          size={28}
          color={liked ? colors.primary : colors.white}
          fill={liked ? colors.primary : 'none'}
        />
        <Text style={styles.count}>{likesCount}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.action}
        onPress={onShare}
        accessibilityLabel={t('stories.share')}
        accessibilityRole="button"
      >
        <Share2 size={26} color={colors.white} />
        <Text style={styles.count}>{t('stories.share')}</Text>
      </TouchableOpacity>

      <View style={styles.action} pointerEvents="none">
        <Eye size={22} color="rgba(255,255,255,0.7)" />
        <Text style={[styles.count, styles.viewCount]}>{viewsCount}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 12,
    bottom: 100,
    alignItems: 'center',
    gap: 20,
  },
  action: { alignItems: 'center', gap: 4 },
  count: { fontSize: rs(12), color: colors.white, fontWeight: '600', textAlign: 'center' },
  viewCount: { color: 'rgba(255,255,255,0.7)', fontSize: rs(11) },
});
