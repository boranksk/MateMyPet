import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Check, X, Crown, Zap, Eye, Filter, Star, PawPrint } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { Button } from '../../components/common/Button';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

type RouteType = RouteProp<RootStackParamList, 'Paywall'>;

interface FeatureItem {
  icon: React.ReactNode;
  labelKey: string;
  free: boolean;
  premium: boolean;
  freeLabel?: string;
  premiumLabel?: string;
}

const FEATURES: FeatureItem[] = [
  { icon: <PawPrint size={16} color={colors.primary} />, labelKey: 'paywall.petLimit', free: true, premium: true, freeLabel: '5', premiumLabel: '15' },
  { icon: <Zap size={16} color={colors.primary} />, labelKey: 'paywall.unlimitedSwipes', free: false, premium: true },
  { icon: <Star size={16} color={colors.superlike} />, labelKey: 'paywall.unlimitedSuperlikes', free: false, premium: true },
  { icon: <Eye size={16} color={colors.secondary} />, labelKey: 'paywall.seeWhoLiked', free: false, premium: true },
  { icon: <Filter size={16} color={colors.primary} />, labelKey: 'paywall.advancedFilters', free: false, premium: true },
  { icon: <Crown size={16} color="#FFD700" />, labelKey: 'paywall.urgentMode', free: false, premium: true },
];

const TESTIMONIALS = [
  { text: 'paywall.testimonial1', name: 'Ayşe K.' },
  { text: 'paywall.testimonial2', name: 'Mehmet D.' },
];

export const PaywallScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<RouteType>();

  const featureKey = route.params?.featureKey;

  const handlePurchase = () => {
    // TODO: RevenueCat integration
    // RevenueCat.purchasePackage('premium_monthly')
    console.log('[TODO] Purchase premium monthly');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.primary, colors.secondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safe}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => navigation.goBack()}
          accessibilityLabel={t('common.cancel')}
          accessibilityRole="button"
        >
          <X size={22} color={colors.white} />
        </TouchableOpacity>

        <ScrollView
          contentContainerStyle={[styles.scroll, isTablet && styles.scrollTablet]}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero */}
          <View style={styles.hero}>
            <Crown size={52} color="#FFD700" />
            <Text style={styles.heroTitle}>{t('paywall.title')}</Text>
            <Text style={styles.heroSub}>
              {featureKey ? t(`paywall.feature_${featureKey}`) : t('paywall.subtitle')}
            </Text>
          </View>

          {/* Feature comparison */}
          <View style={styles.comparisonCard}>
            <View style={styles.compHeader}>
              <Text style={styles.compCol}>{t('paywall.feature')}</Text>
              <Text style={styles.compColBadge}>{t('paywall.free')}</Text>
              <Text style={[styles.compColBadge, styles.compColPremium]}>{t('paywall.premium')}</Text>
            </View>

            {FEATURES.map((f, i) => (
              <View key={i} style={[styles.compRow, i % 2 === 0 && styles.compRowAlt]}>
                <View style={styles.compFeature}>
                  {f.icon}
                  <Text style={styles.compFeatureText} numberOfLines={2}>{t(f.labelKey)}</Text>
                </View>
                <View style={styles.compCheck}>
                  {f.freeLabel
                    ? <Text style={styles.compValueText}>{f.freeLabel}</Text>
                    : f.free
                    ? <Check size={16} color={colors.success} />
                    : <X size={16} color={colors.textMuted} />}
                </View>
                <View style={styles.compCheck}>
                  {f.premiumLabel
                    ? <Text style={[styles.compValueText, styles.compColPremium]}>{f.premiumLabel}</Text>
                    : <Check size={16} color={colors.success} />}
                </View>
              </View>
            ))}
          </View>

          {/* Price */}
          <View style={styles.priceCard}>
            <Text style={styles.priceBadge}>{t('paywall.mostPopular')}</Text>
            <Text style={styles.price}>₺149.99</Text>
            <Text style={styles.perMonth}>{t('paywall.perMonth')}</Text>
            <Text style={styles.priceNote}>{t('paywall.cancelAnytime')}</Text>
          </View>

          {/* CTA */}
          <TouchableOpacity
            style={styles.ctaBtn}
            onPress={handlePurchase}
            accessibilityLabel={t('paywall.startPremium')}
            accessibilityRole="button"
          >
            <Crown size={20} color={colors.primary} />
            <Text style={styles.ctaBtnText}>{t('paywall.startPremium')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dismissBtn}
            onPress={() => navigation.goBack()}
            accessibilityLabel={t('paywall.maybeLater')}
            accessibilityRole="button"
          >
            <Text style={styles.dismissText}>{t('paywall.maybeLater')}</Text>
          </TouchableOpacity>

          {/* Testimonials */}
          <View style={styles.testimonials}>
            {TESTIMONIALS.map((item, i) => (
              <View key={i} style={styles.testimonialCard}>
                <Text style={styles.testimonialText}>"{t(item.text)}"</Text>
                <Text style={styles.testimonialName}>— {item.name}</Text>
              </View>
            ))}
          </View>

          {/* Legal disclaimer */}
          <Text style={styles.legalDisclaimer}>{t('legal.disclaimer')}</Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  closeBtn: {
    position: 'absolute',
    top: 52,
    right: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  scroll: { paddingHorizontal: 20, paddingTop: 64, paddingBottom: 48, gap: 20 },
  scrollTablet: { maxWidth: 560, alignSelf: 'center', width: '100%' },
  hero: { alignItems: 'center', gap: 12, paddingVertical: 16 },
  heroTitle: { fontSize: rs(30), fontWeight: '900', color: colors.white, textAlign: 'center' },
  heroSub: { fontSize: rs(15), color: 'rgba(255,255,255,0.85)', textAlign: 'center', lineHeight: rs(22) },
  comparisonCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow.soft,
  },
  compHeader: {
    flexDirection: 'row',
    backgroundColor: `${colors.primary}08`,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  compCol: { flex: 2, fontSize: rs(12), fontWeight: '700', color: colors.textSecondary },
  compColBadge: { width: 64, fontSize: rs(12), fontWeight: '700', color: colors.textSecondary, textAlign: 'center' },
  compColPremium: { color: colors.primary },
  compRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12 },
  compRowAlt: { backgroundColor: `${colors.primary}04` },
  compFeature: { flex: 2, flexDirection: 'row', alignItems: 'center', gap: 8 },
  compFeatureText: { flex: 1, fontSize: rs(12), color: colors.textPrimary },
  compCheck: { width: 64, alignItems: 'center' },
  compValueText: { fontSize: rs(13), fontWeight: '700', color: colors.textSecondary },
  priceCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: radius.lg,
    padding: 20,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  priceBadge: { fontSize: rs(12), fontWeight: '700', color: '#FFD700', letterSpacing: 1 },
  price: { fontSize: rs(42), fontWeight: '900', color: colors.white },
  perMonth: { fontSize: rs(14), color: 'rgba(255,255,255,0.75)' },
  priceNote: { fontSize: rs(12), color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FFD700',
    borderRadius: radius.lg,
    paddingVertical: 18,
  },
  ctaBtnText: { fontSize: rs(17), fontWeight: '800', color: colors.primary },
  dismissBtn: { alignItems: 'center', paddingVertical: 8 },
  dismissText: { fontSize: rs(14), color: 'rgba(255,255,255,0.7)' },
  testimonials: { gap: 12 },
  testimonialCard: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.md,
    padding: 14,
    gap: 6,
  },
  testimonialText: { fontSize: rs(13), color: colors.white, fontStyle: 'italic', lineHeight: rs(19) },
  testimonialName: { fontSize: rs(12), color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  legalDisclaimer: { fontSize: rs(10), color: 'rgba(255,255,255,0.45)', textAlign: 'center', lineHeight: rs(15) },
});
