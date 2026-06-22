import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { X } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { PersonalityTag, PersonalityType, PetSpecies, PetGender, PetSize } from '../../types/database';
import { createPet } from '../../api/pets';
import { getSpeciesDef } from '../../data/species';
import { createProfile } from '../../api/auth';
import { uploadPetPhoto, uploadOwnerAvatar, uploadVetCertificate } from '../../api/storage';
import { useAuthStore } from '../../store/authStore';
import { usePetStore } from '../../store/petStore';
import { useUIStore } from '../../store/uiStore';
import { PERSONALITY_TYPE_INFO } from '../../utils/personality';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Button } from '../../components/common/Button';
import { Step1Basic } from './steps/Step1Basic';
import { Step2Photos } from './steps/Step2Photos';
import { Step3Personality } from './steps/Step3Personality';
import { Step4Health } from './steps/Step4Health';
import { Step5Owner } from './steps/Step5Owner';

const TOTAL_STEPS = 5;
const STEP_TITLES = [
  'wizard.step1Title',
  'wizard.step2Title',
  'wizard.step3Title',
  'wizard.step4Title',
  'wizard.step5Title',
];

export const PetWizardScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { supabaseUser, setProfile } = useAuthStore();
  const { setMyPets, setActivePet } = usePetStore();
  const { pendingPersonalityType, setPendingPersonalityType } = useUIStore();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [step1, setStep1] = useState({ name: '', species: '' as PetSpecies | '', breed: '', dob: '', gender: '' as PetGender | '', size: '' as PetSize | '' });
  const [step1Errors, setStep1Errors] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<string[]>([]);
  const [tags, setTags] = useState<PersonalityTag[]>([]);
  const [health, setHealth] = useState({
    vaccineKarma: false,
    vaccineKuduz: false,
    vaccineLosemi: false,
    isDewormed: false,
    isNeutered: false,
    vetCertificateUri: null as string | null,
  });
  const [ownerData, setOwnerData] = useState({ displayName: '', city: '', bio: '', avatarUri: null as string | null });
  const [ownerErrors, setOwnerErrors] = useState<Record<string, string>>({});
  const [personalityType, setPersonalityType] = useState<PersonalityType | null>(null);

  // Pick up personality test result when returning from PersonalityTestScreen
  useFocusEffect(
    useCallback(() => {
      if (pendingPersonalityType) {
        setPersonalityType(pendingPersonalityType);
        setPendingPersonalityType(null);
      }
    }, [pendingPersonalityType])
  );

  const validateStep1 = () => {
    const e: Record<string, string> = {};
    if (!step1.name.trim()) e.name = t('common.required');
    if (!step1.species) e.species = t('common.required');
    if (!step1.gender) e.gender = t('common.required');
    if (!step1.size) e.size = t('common.required');
    if (step1.species && getSpeciesDef(step1.species)?.crossbreedable === false && !step1.breed) {
      e.breed = t('common.required');
    }
    setStep1Errors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep5 = () => {
    const e: Record<string, string> = {};
    if (!ownerData.displayName.trim()) e.displayName = t('common.required');
    setOwnerErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 5) { handleComplete(); return; }
    setStep((s) => s + 1);
  };

  const handleComplete = async () => {
    if (!validateStep5() || !supabaseUser) return;
    setLoading(true);
    try {
      let avatarUrl: string | null = null;
      if (ownerData.avatarUri) {
        avatarUrl = await uploadOwnerAvatar(supabaseUser.id, ownerData.avatarUri);
      }

      const profile = await createProfile(
        supabaseUser.id,
        supabaseUser.email ?? '',
        ownerData.displayName,
        ownerData.city,
        avatarUrl
      );
      setProfile(profile);

      const pet = await createPet({
        owner_id: supabaseUser.id,
        name: step1.name,
        species: step1.species as PetSpecies,
        breed: step1.breed || null,
        dob: step1.dob || null,
        gender: step1.gender as PetGender,
        size: step1.size as PetSize,
        bio: ownerData.bio || null,
        personality_tags: tags,
        is_vaccinated: health.vaccineKarma && health.vaccineKuduz && health.vaccineLosemi,
        vaccine_karma: health.vaccineKarma,
        vaccine_kuduz: health.vaccineKuduz,
        vaccine_losemi: health.vaccineLosemi,
        is_dewormed: health.isDewormed,
        is_neutered: health.isNeutered,
        vet_certificate_url: null,
        photos: [],
        is_active: true,
        is_verified: false,
        boost_expires_at: null,
        personality_type: personalityType ?? null,
      });

      const uploadedPhotos = await Promise.all(
        photos.map((uri, idx) => uploadPetPhoto(pet.id, uri, idx))
      );

      let vetCertUrl: string | null = null;
      if (health.vetCertificateUri) {
        vetCertUrl = await uploadVetCertificate(pet.id, health.vetCertificateUri);
      }

      const { updatePet } = await import('../../api/pets');
      const updatedPet = await updatePet(pet.id, { photos: uploadedPhotos, vet_certificate_url: vetCertUrl });

      setMyPets([updatedPet]);
      setActivePet(updatedPet);
      navigation.replace('Main');
    } catch (err) {
      Alert.alert(t('common.error'), t('errors.saveFailed'));
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1: return <Step1Basic data={step1} onChange={(d) => setStep1((s) => ({ ...s, ...d }))} errors={step1Errors} />;
      case 2: return <Step2Photos photos={photos} onChange={setPhotos} />;
      case 3: return <Step3Personality selected={tags} onChange={setTags} />;
      case 4: return <Step4Health data={health} onChange={(d) => setHealth((s) => ({ ...s, ...d }))} />;
      case 5: return <Step5Owner data={ownerData} onChange={(d) => setOwnerData((s) => ({ ...s, ...d }))} errors={ownerErrors} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {navigation.canGoBack() && (
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => navigation.goBack()}
            accessibilityLabel={t('common.cancel')}
            accessibilityRole="button"
          >
            <X size={22} color={colors.textMuted} />
          </TouchableOpacity>
        )}
        <Text style={styles.stepLabel}>{t('wizard.step')} {step} {t('wizard.of')} {TOTAL_STEPS}</Text>
        <Text style={styles.title}>{t(STEP_TITLES[step - 1])}</Text>
        <ProgressBar current={step} total={TOTAL_STEPS} />
      </View>

      <View style={styles.content}>{renderStep()}</View>

      {/* Personality test shortcut shown only on step 3 */}
      {step === 3 && (
        <TouchableOpacity
          style={styles.personalityTestRow}
          onPress={() =>
            navigation.navigate('PersonalityTest', { returnToWizard: true })
          }
          accessibilityLabel={t('personality.takeTest')}
          accessibilityRole="button"
        >
          {personalityType ? (
            <Text style={styles.personalityTestDone}>
              {PERSONALITY_TYPE_INFO[personalityType].emoji}{' '}
              {t(PERSONALITY_TYPE_INFO[personalityType].nameKey)} ✓
            </Text>
          ) : (
            <Text style={styles.personalityTestLink}>
              🎯 {t('personality.takeTest')}
            </Text>
          )}
        </TouchableOpacity>
      )}

      <View style={styles.footer}>
        {step > 1 && (
          <Button
            label={t('common.back')}
            onPress={() => setStep((s) => s - 1)}
            variant="outline"
            style={styles.backBtn}
          />
        )}
        <Button
          label={step === TOTAL_STEPS ? t('wizard.completeProfile') : t('common.next')}
          onPress={handleNext}
          loading={loading}
          style={step === 1 ? styles.nextBtnFull : styles.nextBtn}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingTop: 16, paddingHorizontal: 20, gap: 8, paddingBottom: 16 },
  closeBtn: { position: 'absolute', top: 16, right: 20, width: 32, height: 32, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  stepLabel: { fontSize: rs(13), color: colors.textMuted, fontWeight: '500' },
  title: { fontSize: rs(22), fontWeight: '800', color: colors.textPrimary, marginBottom: 4 },
  content: { flex: 1 },
  personalityTestRow: {
    marginHorizontal: 20,
    marginBottom: 4,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    alignItems: 'center',
    ...shadow.soft,
  },
  personalityTestLink: {
    fontSize: rs(15),
    fontWeight: '700',
    color: colors.white,
  },
  personalityTestDone: {
    fontSize: rs(15),
    fontWeight: '700',
    color: colors.white,
  },
  footer: { flexDirection: 'row', padding: 20, gap: 12, borderTopWidth: 1, borderTopColor: colors.border },
  backBtn: { flex: 1 },
  nextBtn: { flex: 2 },
  nextBtnFull: { flex: 1 },
});
