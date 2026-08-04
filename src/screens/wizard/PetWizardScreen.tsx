import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useFocusEffect, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { X, Target, Check } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { Pet, PersonalityTag, PersonalityType, PetSpecies, PetGender, PetSize } from '../../types/database';
import { createPet, updatePet, getPetById, getMyPets } from '../../api/pets';
import { getSpeciesDef } from '../../data/species';
import { createProfile } from '../../api/auth';
import { uploadPetPhoto, uploadVetCertificate } from '../../api/storage';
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

const TOTAL_STEPS = 4;
const STEP_TITLES = [
  'wizard.step1Title',
  'wizard.step2Title',
  'wizard.step3Title',
  'wizard.step4Title',
];

export const PetWizardScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'PetWizard'>>();
  const editPetId = route.params?.editPetId;
  const { supabaseUser, profile: authProfile, setProfile } = useAuthStore();
  const { myPets, activePet, setMyPets, setActivePet } = usePetStore();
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
  const [bio, setBio] = useState('');
  const [personalityType, setPersonalityType] = useState<PersonalityType | null>(null);
  // Bumped after async prefill so uncontrolled inputs remount with fresh defaultValue
  const [prefillKey, setPrefillKey] = useState(0);

  // Edit mode: prefill wizard state from the existing pet + profile
  useEffect(() => {
    if (!editPetId) return;
    const prefill = (pet: Pet) => {
      setStep1({
        name: pet.name,
        species: pet.species,
        breed: pet.breed ?? '',
        dob: pet.dob ?? '',
        gender: pet.gender,
        size: pet.size,
      });
      setPhotos(pet.photos ?? []);
      setTags(pet.personality_tags ?? []);
      setHealth((h) => ({
        ...h,
        vaccineKarma: !!pet.vaccine_karma,
        vaccineKuduz: !!pet.vaccine_kuduz,
        vaccineLosemi: !!pet.vaccine_losemi,
        isDewormed: !!pet.is_dewormed,
        isNeutered: !!pet.is_neutered,
      }));
      setPersonalityType(pet.personality_type ?? null);
      setBio(pet.bio ?? '');
      setPrefillKey((k) => k + 1);
    };
    const existing = myPets.find((p) => p.id === editPetId);
    if (existing) {
      prefill(existing);
    } else {
      getPetById(editPetId).then((pet) => { if (pet) prefill(pet); });
    }
  }, [editPetId]);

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

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && photos.length === 0) {
      Alert.alert(t('common.error'), t('wizard.photoRequired'));
      return;
    }
    if (step === TOTAL_STEPS) { handleComplete(); return; }
    setStep((s) => s + 1);
  };

  const handleComplete = async () => {
    if (!supabaseUser) return;
    setLoading(true);
    try {
      if (editPetId) {
        await handleUpdate();
        return;
      }

      // Owner is the logged-in user; create the profile row only if it doesn't exist yet
      if (!authProfile) {
        const profile = await createProfile(
          supabaseUser.id,
          supabaseUser.email ?? '',
          supabaseUser.email?.split('@')[0] ?? '',
          '',
          null
        );
        setProfile(profile);
      }

      const pet = await createPet({
        owner_id: supabaseUser.id,
        name: step1.name,
        species: step1.species as PetSpecies,
        breed: step1.breed || null,
        dob: step1.dob || null,
        gender: step1.gender as PetGender,
        size: step1.size as PetSize,
        bio: bio.trim() || null,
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

      const updatedPet = await updatePet(pet.id, { photos: uploadedPhotos, vet_certificate_url: vetCertUrl });

      const refreshed = await getMyPets(supabaseUser.id);
      setMyPets(refreshed.length > 0 ? refreshed : [updatedPet]);
      setActivePet(updatedPet);
      navigation.replace('Main');
    } catch (err) {
      console.error('Pet wizard save failed:', err);
      const detail = (err as { message?: string })?.message;
      Alert.alert(t('common.error'), detail ? `${t('errors.saveFailed')}\n\n${detail}` : t('errors.saveFailed'));
    } finally {
      setLoading(false);
    }
  };

  // Edit mode: update the pet in place instead of inserting a new row
  const handleUpdate = async () => {
    if (!supabaseUser || !editPetId) return;
    try {
      // Keep already-uploaded photo URLs; upload only newly picked local files
      const existingUrls = photos.filter((p) => p.startsWith('http'));
      const localUris = photos.filter((p) => !p.startsWith('http'));
      const uploaded = await Promise.all(
        localUris.map((uri, idx) => uploadPetPhoto(editPetId, uri, existingUrls.length + idx))
      );

      let vetCertUrl: string | null = null;
      if (health.vetCertificateUri && !health.vetCertificateUri.startsWith('http')) {
        vetCertUrl = await uploadVetCertificate(editPetId, health.vetCertificateUri);
      }

      const updatedPet = await updatePet(editPetId, {
        name: step1.name,
        species: step1.species as PetSpecies,
        breed: step1.breed || null,
        dob: step1.dob || null,
        gender: step1.gender as PetGender,
        size: step1.size as PetSize,
        bio: bio.trim() || null,
        personality_tags: tags,
        is_vaccinated: health.vaccineKarma && health.vaccineKuduz && health.vaccineLosemi,
        vaccine_karma: health.vaccineKarma,
        vaccine_kuduz: health.vaccineKuduz,
        vaccine_losemi: health.vaccineLosemi,
        is_dewormed: health.isDewormed,
        is_neutered: health.isNeutered,
        photos: [...existingUrls, ...uploaded],
        ...(vetCertUrl ? { vet_certificate_url: vetCertUrl } : {}),
        personality_type: personalityType ?? null,
      });

      const refreshed = await getMyPets(supabaseUser.id);
      setMyPets(refreshed);
      if (activePet?.id === editPetId) setActivePet(updatedPet);
      navigation.goBack();
    } catch (err) {
      console.error('Pet wizard update failed:', err);
      const detail = (err as { message?: string })?.message;
      Alert.alert(t('common.error'), detail ? `${t('errors.saveFailed')}\n\n${detail}` : t('errors.saveFailed'));
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1: return <Step1Basic data={step1} onChange={(d) => setStep1((s) => ({ ...s, ...d }))} errors={step1Errors} />;
      case 2: return <Step2Photos photos={photos} onChange={setPhotos} />;
      case 3: return <Step3Personality selected={tags} onChange={setTags} bio={bio} onBioChange={setBio} />;
      case 4: return <Step4Health data={health} onChange={(d) => setHealth((s) => ({ ...s, ...d }))} />;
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

      <View style={styles.content} key={prefillKey}>{renderStep()}</View>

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
