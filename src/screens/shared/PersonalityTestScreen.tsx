import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { X } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { PersonalityType } from '../../types/database';
import { PERSONALITY_QUESTIONS } from '../../data/personalityQuestions';
import { calculatePersonalityType } from '../../utils/personality';
import { updatePet } from '../../api/pets';
import { usePetStore } from '../../store/petStore';
import { useUIStore } from '../../store/uiStore';
import { QuestionCard } from '../../components/personality/QuestionCard';
import { PersonalityResult } from '../../components/personality/PersonalityResult';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Button } from '../../components/common/Button';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';

type RouteType = RouteProp<RootStackParamList, 'PersonalityTest'>;

const TOTAL = PERSONALITY_QUESTIONS.length;

export const PersonalityTestScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteType>();
  const { petId, returnToWizard } = route.params ?? {};

  const { activePet, setActivePet } = usePetStore();
  const { setPendingPersonalityType } = useUIStore();

  const [currentQ, setCurrentQ] = useState(0);
  // answers[i] = selected option key for question i
  const [answers, setAnswers] = useState<(string | null)[]>(Array(TOTAL).fill(null));
  const [result, setResult] = useState<PersonalityType | null>(null);
  const [saving, setSaving] = useState(false);

  // Slide animation
  const slideAnim = useRef(new Animated.Value(0)).current;

  const animateToNext = (forward: boolean, callback: () => void) => {
    const dir = forward ? -1 : 1;
    Animated.sequence([
      Animated.timing(slideAnim, {
        toValue: dir * 30,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start();
    // Call callback immediately so state updates before animation settles
    callback();
  };

  const handleSelectOption = (key: string) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentQ] = key;
      return next;
    });
  };

  const handleNext = () => {
    if (answers[currentQ] === null) {
      Alert.alert('', t('common.required'));
      return;
    }
    if (currentQ < TOTAL - 1) {
      animateToNext(true, () => setCurrentQ((q) => q + 1));
    } else {
      const finalAnswers = answers.map((a) => a ?? 'a');
      const type = calculatePersonalityType(finalAnswers);
      finishWithResult(type);
    }
  };

  const handleBack = () => {
    if (currentQ > 0) {
      animateToNext(false, () => setCurrentQ((q) => q - 1));
    }
  };

  const finishWithResult = (type: PersonalityType) => {
    setResult(type);
  };

  const handleDone = async () => {
    if (!result) return;
    setSaving(true);
    try {
      if (returnToWizard) {
        // Pass result back to the wizard via uiStore — wizard reads it on focus
        setPendingPersonalityType(result);
        navigation.goBack();
      } else if (petId) {
        // Save directly to an existing pet
        const updated = await updatePet(petId, { personality_type: result });
        if (activePet?.id === petId) {
          setActivePet(updated);
        }
        navigation.goBack();
      } else if (activePet) {
        // Fallback: save to active pet
        const updated = await updatePet(activePet.id, { personality_type: result });
        setActivePet(updated);
        navigation.goBack();
      } else {
        navigation.goBack();
      }
    } catch {
      Alert.alert(t('common.error'), t('errors.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const handleRetake = () => {
    setResult(null);
    setCurrentQ(0);
    setAnswers(Array(TOTAL).fill(null));
  };

  const handleClose = () => {
    navigation.goBack();
  };

  const petName =
    petId
      ? activePet?.id === petId
        ? activePet?.name ?? ''
        : ''
      : activePet?.name ?? '';

  if (result) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerSpacer} />
          <TouchableOpacity
            onPress={handleClose}
            accessibilityLabel={t('common.cancel')}
            accessibilityRole="button"
          >
            <X size={22} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <PersonalityResult
          petName={petName}
          result={result}
          onRetake={handleRetake}
          onDone={handleDone}
        />
      </SafeAreaView>
    );
  }

  const question = PERSONALITY_QUESTIONS[currentQ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>{t('personality.testTitle')}</Text>
        </View>
        <TouchableOpacity
          onPress={handleClose}
          accessibilityLabel={t('common.cancel')}
          accessibilityRole="button"
        >
          <X size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Progress */}
      <View style={styles.progressRow}>
        <ProgressBar current={currentQ + 1} total={TOTAL} />
      </View>

      {/* Question */}
      <Animated.View
        style={[styles.questionWrapper, { transform: [{ translateX: slideAnim }] }]}
      >
        <QuestionCard
          question={question}
          questionNumber={currentQ + 1}
          total={TOTAL}
          selectedKey={answers[currentQ]}
          onSelect={handleSelectOption}
        />
      </Animated.View>

      {/* Footer */}
      <View style={styles.footer}>
        {currentQ > 0 && (
          <Button
            label={t('common.back')}
            onPress={handleBack}
            variant="outline"
            style={styles.backBtn}
          />
        )}
        <Button
          label={
            currentQ === TOTAL - 1 ? t('common.done') : t('common.next')
          }
          onPress={handleNext}
          loading={saving}
          style={currentQ === 0 ? styles.nextBtnFull : styles.nextBtn}
          disabled={answers[currentQ] === null}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerLeft: { flex: 1 },
  headerSpacer: { flex: 1 },
  headerTitle: { fontSize: rs(17), fontWeight: '700', color: colors.textPrimary },
  progressRow: { paddingHorizontal: 20, paddingBottom: 8 },
  questionWrapper: { flex: 1 },
  footer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  backBtn: { flex: 1 },
  nextBtn: { flex: 2 },
  nextBtnFull: { flex: 1 },
});
