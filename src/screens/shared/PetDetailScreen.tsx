import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { useRoute } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import { CheckCircle, X } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { Pet } from '../../types/database';
import { getPetById } from '../../api/pets';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Badge } from '../../components/common/Badge';
import { colors } from '../../theme/colors';
import { rs, wp } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';
import { formatAge } from '../../utils/date';

type RouteType = RouteProp<RootStackParamList, 'PetDetail'>;
const { width } = Dimensions.get('window');

export const PetDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<RouteType>();
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPetById(route.params.petId).then((p) => { setPet(p); setLoading(false); });
  }, [route.params.petId]);

  if (loading) return <LoadingSpinner fullscreen />;
  if (!pet) return <View style={styles.container}><Text>Bulunamadı</Text></View>;

  const age = formatAge(pet.dob, t);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {pet.photos.length > 0 && (
          <Image source={{ uri: pet.photos[0] }} style={[styles.mainPhoto, { width }]} contentFit="cover" accessibilityLabel={pet.name} />
        )}

        <View style={styles.body}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{pet.name}, {age}</Text>
            {pet.is_verified && <Badge label="✓ Doğrulandı" variant="verified" />}
          </View>
          {pet.breed && <Text style={styles.breed}>{pet.breed}</Text>}

          {pet.bio && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('petDetail.about')}</Text>
              <Text style={styles.bio}>{pet.bio}</Text>
            </View>
          )}

          {pet.personality_tags.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('petDetail.personality')}</Text>
              <View style={styles.tags}>
                {pet.personality_tags.map((tag) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{t(`wizard.${tag}`)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('petDetail.health')}</Text>
            <View style={styles.healthRow}>
              <View style={[styles.healthItem, pet.is_vaccinated ? styles.healthGood : styles.healthBad]}>
                <CheckCircle size={16} color={pet.is_vaccinated ? colors.success : colors.textMuted} />
                <Text style={styles.healthText}>{t('petDetail.vaccinated')}</Text>
              </View>
              <View style={[styles.healthItem, pet.is_neutered ? styles.healthGood : styles.healthBad]}>
                <CheckCircle size={16} color={pet.is_neutered ? colors.success : colors.textMuted} />
                <Text style={styles.healthText}>{t('petDetail.neutered')}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  mainPhoto: { height: width * 1.1 },
  body: { padding: 20, gap: 20 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  name: { fontSize: rs(28), fontWeight: '800', color: colors.textPrimary },
  breed: { fontSize: rs(16), color: colors.textSecondary, marginTop: -12 },
  section: { gap: 10 },
  sectionTitle: { fontSize: rs(16), fontWeight: '700', color: colors.textPrimary },
  bio: { fontSize: rs(15), color: colors.textSecondary, lineHeight: rs(22) },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.full, backgroundColor: `${colors.primary}15` },
  tagText: { fontSize: rs(13), color: colors.primary, fontWeight: '600' },
  healthRow: { flexDirection: 'row', gap: 12 },
  healthItem: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.md },
  healthGood: { backgroundColor: `${colors.success}15` },
  healthBad: { backgroundColor: colors.inputBg },
  healthText: { fontSize: rs(13), color: colors.textPrimary, fontWeight: '500' },
});
