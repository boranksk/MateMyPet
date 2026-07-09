import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useSharedValue, useAnimatedScrollHandler, useAnimatedStyle, interpolate } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Heart, PawPrint, CalendarHeart, LucideIcon } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { colors } from '../../theme/colors';
import { rs, wp } from '../../hooks/useResponsive';
import { Button } from '../../components/common/Button';

const { width } = Dimensions.get('window');

interface Slide {
  key: string;
  Icon: LucideIcon;
  tint: string;
  tintSoft: string;
  titleKey: string;
  subtitleKey: string;
}

const SLIDES: Slide[] = [
  {
    key: '1',
    Icon: Heart,
    tint: colors.primary,
    tintSoft: colors.primarySoft,
    titleKey: 'onboarding.slide1Title',
    subtitleKey: 'onboarding.slide1Subtitle',
  },
  {
    key: '2',
    Icon: PawPrint,
    tint: colors.secondaryDark,
    tintSoft: colors.secondarySoft,
    titleKey: 'onboarding.slide2Title',
    subtitleKey: 'onboarding.slide2Subtitle',
  },
  {
    key: '3',
    Icon: CalendarHeart,
    tint: colors.adoption,
    tintSoft: colors.adoptionSoft,
    titleKey: 'onboarding.slide3Title',
    subtitleKey: 'onboarding.slide3Subtitle',
  },
];

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList<Slide>);

export const OnboardingScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList<Slide>>(null);
  const scrollX = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({ onScroll: (e) => { scrollX.value = e.contentOffset.x; } });

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
      setActiveIndex(activeIndex + 1);
    } else {
      navigation.navigate('Auth');
    }
  };

  const renderItem = ({ item }: ListRenderItemInfo<Slide>) => (
    <View style={[styles.slide, { width }]}>
      <View style={[styles.iconCircle, { backgroundColor: item.tintSoft }]}>
        <item.Icon size={rs(64)} color={item.tint} strokeWidth={1.75} />
      </View>
      <Text style={styles.title}>{t(item.titleKey)}</Text>
      <Text style={styles.subtitle}>{t(item.subtitleKey)}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <AnimatedFlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => {
          setActiveIndex(Math.round(e.nativeEvent.contentOffset.x / width));
        }}
      />
      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, activeIndex === i ? styles.dotActive : styles.dotInactive]}
            />
          ))}
        </View>
        <Button
          label={activeIndex === SLIDES.length - 1 ? t('onboarding.getStarted') : t('common.next')}
          onPress={handleNext}
          style={styles.button}
          accessibilityLabel={activeIndex === SLIDES.length - 1 ? t('onboarding.getStarted') : t('common.next')}
        />
        {activeIndex < SLIDES.length - 1 && (
          <TouchableOpacity onPress={() => navigation.navigate('Auth')} style={styles.skipBtn} accessibilityLabel={t('common.skip')}>
            <Text style={styles.skipText}>{t('common.skip')}</Text>
          </TouchableOpacity>
        )}
        {activeIndex === SLIDES.length - 1 && (
          <Text style={styles.legalText}>{t('legal.disclaimer')}</Text>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  title: { fontSize: rs(28), fontWeight: '800', color: colors.textPrimary, textAlign: 'center', marginBottom: 16 },
  subtitle: { fontSize: rs(16), color: colors.textSecondary, textAlign: 'center', lineHeight: rs(24) },
  footer: { paddingHorizontal: 24, paddingBottom: 20, gap: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { backgroundColor: colors.primary, width: 24 },
  dotInactive: { backgroundColor: colors.border },
  button: { width: '100%' },
  skipBtn: { alignItems: 'center', paddingVertical: 8 },
  skipText: { color: colors.textSecondary, fontSize: rs(14) },
  legalText: { fontSize: rs(10), color: colors.textMuted, textAlign: 'center', lineHeight: rs(15), paddingHorizontal: 8 },
});
