import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { Check, X } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';
import { Button } from '../../components/common/Button';

interface Plan {
  id: string;
  nameKey: string;
  price: string;
  features: { key: string; included: boolean }[];
  highlighted?: boolean;
}

const PLANS: Plan[] = [
  {
    id: 'free',
    nameKey: 'paywall.free',
    price: '₺0',
    features: [
      { key: 'paywall.swipesPerDay', included: true },
      { key: 'paywall.superlikesPerDay', included: true },
      { key: 'paywall.seeWhoLiked', included: false },
      { key: 'paywall.profileBoost', included: false },
      { key: 'paywall.verifiedBadge', included: false },
    ],
  },
  {
    id: 'premium',
    nameKey: 'paywall.premium',
    price: '₺49.99',
    highlighted: true,
    features: [
      { key: 'paywall.unlimitedSwipes', included: true },
      { key: 'paywall.seeWhoLiked', included: true },
      { key: 'paywall.profileBoost', included: true },
      { key: 'paywall.verifiedBadge', included: false },
      { key: 'paywall.litterAnnouncements', included: false },
    ],
  },
  {
    id: 'breeder_pro',
    nameKey: 'paywall.breederPro',
    price: '₺99.99',
    features: [
      { key: 'paywall.unlimitedSwipes', included: true },
      { key: 'paywall.seeWhoLiked', included: true },
      { key: 'paywall.profileBoost', included: true },
      { key: 'paywall.verifiedBadge', included: true },
      { key: 'paywall.litterAnnouncements', included: true },
    ],
  },
];

export const PaywallScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();

  const handlePurchase = (planId: string) => {
    // TODO: RevenueCat integration
    // RevenueCat.purchasePackage(planId)
    console.log(`[TODO] Purchase: ${planId}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()} accessibilityLabel={t('common.cancel')}>
        <X size={24} color={colors.textPrimary} />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={[styles.scroll, isTablet && styles.scrollTablet]} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t('paywall.title')}</Text>
        <Text style={styles.subtitle}>Evcil hayvanın için en iyi eşleşmeyi bul</Text>

        {PLANS.map((plan) => (
          <View key={plan.id} style={[styles.planCard, plan.highlighted && styles.planHighlighted]}>
            {plan.highlighted && <Text style={styles.popularBadge}>⭐ En Popüler</Text>}
            <View style={styles.planHeader}>
              <Text style={[styles.planName, plan.highlighted && styles.planNameHighlighted]}>{t(plan.nameKey)}</Text>
              <View style={styles.priceRow}>
                <Text style={[styles.price, plan.highlighted && styles.priceHighlighted]}>{plan.price}</Text>
                {plan.id !== 'free' && <Text style={styles.perMonth}>{t('paywall.perMonth')}</Text>}
              </View>
            </View>

            {plan.features.map((f) => (
              <View key={f.key} style={styles.featureRow}>
                {f.included
                  ? <Check size={16} color={colors.success} />
                  : <X size={16} color={colors.textMuted} />}
                <Text style={[styles.featureText, !f.included && styles.featureTextOff]}>
                  {t(f.key)}
                </Text>
              </View>
            ))}

            {plan.id !== 'free' && (
              <Button
                label={t('paywall.choosePlan')}
                onPress={() => handlePurchase(plan.id)}
                variant={plan.highlighted ? 'primary' : 'outline'}
                style={styles.planBtn}
              />
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  closeBtn: { position: 'absolute', top: 56, right: 20, zIndex: 10, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 20, paddingTop: 60, gap: 16, paddingBottom: 40 },
  scrollTablet: { maxWidth: 600, alignSelf: 'center', width: '100%' },
  title: { fontSize: rs(28), fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: rs(15), color: colors.textSecondary, textAlign: 'center' },
  planCard: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 20, gap: 12, ...shadow.soft, borderWidth: 2, borderColor: 'transparent' },
  planHighlighted: { borderColor: colors.primary, backgroundColor: `${colors.primary}05` },
  popularBadge: { fontSize: rs(12), fontWeight: '700', color: colors.primary },
  planHeader: { gap: 4 },
  planName: { fontSize: rs(20), fontWeight: '800', color: colors.textPrimary },
  planNameHighlighted: { color: colors.primary },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  price: { fontSize: rs(28), fontWeight: '800', color: colors.textPrimary },
  priceHighlighted: { color: colors.primary },
  perMonth: { fontSize: rs(14), color: colors.textSecondary },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureText: { fontSize: rs(14), color: colors.textPrimary, flex: 1 },
  featureTextOff: { color: colors.textMuted, textDecorationLine: 'line-through' },
  planBtn: { marginTop: 4 },
});
