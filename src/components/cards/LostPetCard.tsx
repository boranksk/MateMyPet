import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Banknote } from 'lucide-react-native';
import { LostPet } from '../../types/database';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;
const ALERT_RED = '#E53935';

interface Props {
  lostPet: LostPet;
  onPress: () => void;
  onSighting: () => void;
}

export const LostPetCard: React.FC<Props> = ({ lostPet, onPress, onSighting }) => {
  const { t } = useTranslation();
  const pulseAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.5, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const lastSeen = new Date(lostPet.last_seen_date).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
  });

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      accessibilityLabel={lostPet.pet_name}
      accessibilityRole="button"
      activeOpacity={0.92}
    >
      {/* Pulsing border */}
      <Animated.View style={[StyleSheet.absoluteFill, styles.pulseBorder, { opacity: pulseAnim }]} pointerEvents="none" />

      {lostPet.photos.length > 0 && (
        <Image
          source={{ uri: lostPet.photos[0] }}
          style={styles.photo}
          contentFit="cover"
          accessibilityLabel={lostPet.pet_name}
        />
      )}

      <View style={styles.alertBadge}>
        <AlertTriangle size={12} color={colors.white} />
        <Text style={styles.alertBadgeText}>{t('lostPet.badge')}</Text>
      </View>

      {lostPet.reward_amount ? (
        <View style={styles.rewardBadge}>
          <Banknote size={rs(12)} color="#333333" strokeWidth={2.25} />
          <Text style={styles.rewardText}>₺{lostPet.reward_amount}</Text>
        </View>
      ) : null}

      <View style={styles.body}>
        <Text style={styles.name}>{lostPet.pet_name}</Text>

        <View style={styles.row}>
          <Text style={styles.label}>{t('lostPet.lastSeen')}</Text>
          <Text style={styles.value}>{lastSeen} — {lostPet.last_seen_address}</Text>
        </View>

        {lostPet.breed && (
          <View style={styles.row}>
            <Text style={styles.label}>{t('lostPet.breed')}</Text>
            <Text style={styles.value}>{lostPet.breed}</Text>
          </View>
        )}

        {lostPet.description ? (
          <Text style={styles.description} numberOfLines={2}>{lostPet.description}</Text>
        ) : null}

        <TouchableOpacity
          style={styles.sightingBtn}
          onPress={onSighting}
          accessibilityLabel={t('lostPet.sawIt')}
          accessibilityRole="button"
        >
          <Text style={styles.sightingBtnText}>{t('lostPet.sawIt')}</Text>
        </TouchableOpacity>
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
    borderWidth: 2,
    borderColor: ALERT_RED,
  },
  pulseBorder: {
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: ALERT_RED,
    zIndex: 10,
  },
  photo: { width: '100%', height: CARD_WIDTH * 0.55 },
  alertBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: ALERT_RED,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  alertBadgeText: { fontSize: rs(11), fontWeight: '800', color: colors.white },
  rewardBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFD700',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  rewardText: { fontSize: rs(11), fontWeight: '700', color: '#333' },
  body: { padding: 14, gap: 8 },
  name: { fontSize: rs(20), fontWeight: '800', color: colors.textPrimary },
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  label: { fontSize: rs(12), fontWeight: '700', color: ALERT_RED, minWidth: 64 },
  value: { flex: 1, fontSize: rs(12), color: colors.textSecondary, lineHeight: rs(17) },
  description: { fontSize: rs(13), color: colors.textSecondary, lineHeight: rs(18) },
  sightingBtn: {
    backgroundColor: ALERT_RED,
    borderRadius: radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  sightingBtnText: { fontSize: rs(15), fontWeight: '700', color: colors.white },
});
