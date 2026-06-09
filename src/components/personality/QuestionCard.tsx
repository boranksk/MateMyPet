import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Question } from '../../data/personalityQuestions';
import { colors } from '../../theme/colors';
import { rs, wp } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

interface Props {
  question: Question;
  questionNumber: number;
  total: number;
  selectedKey: string | null;
  onSelect: (key: string) => void;
}

export const QuestionCard: React.FC<Props> = ({
  question,
  questionNumber,
  total,
  selectedKey,
  onSelect,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={styles.counter}>
        {t('personality.question')} {questionNumber} {t('personality.of')} {total}
      </Text>
      <Text style={styles.questionText}>{t(question.i18nKey)}</Text>

      <View style={styles.optionsGrid}>
        {question.options.map((option) => {
          const isSelected = selectedKey === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              style={[styles.option, isSelected && styles.optionSelected]}
              onPress={() => onSelect(option.key)}
              activeOpacity={0.7}
              accessibilityLabel={t(option.i18nKey)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                {t(option.i18nKey)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const OPTION_WIDTH = (wp(100) - 40 - 12) / 2;

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 24, gap: 24 },
  counter: {
    fontSize: rs(13),
    color: colors.textMuted,
    fontWeight: '600',
    textAlign: 'center',
  },
  questionText: {
    fontSize: rs(22),
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: rs(30),
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  option: {
    width: OPTION_WIDTH,
    minHeight: 90,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 16,
    ...shadow.soft,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: `${colors.primary}12`,
  },
  optionText: {
    fontSize: rs(15),
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: rs(22),
  },
  optionTextSelected: {
    color: colors.primary,
  },
});
