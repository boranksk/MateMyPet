import { PersonalityType } from '../types/database';
import { PERSONALITY_QUESTIONS, ALL_PERSONALITY_TYPES } from '../data/personalityQuestions';

export interface PersonalityTypeInfo {
  type: PersonalityType;
  emoji: string;
  nameKey: string;
  descKey: string;
  traitsKey: string;
}

export const PERSONALITY_TYPE_INFO: Record<PersonalityType, PersonalityTypeInfo> = {
  boldLider: {
    type: 'boldLider',
    emoji: '🦁',
    nameKey: 'personality.boldLider',
    descKey: 'personality.boldLiderDesc',
    traitsKey: 'personality.boldLiderTraits',
  },
  sosyalKelebek: {
    type: 'sosyalKelebek',
    emoji: '🦋',
    nameKey: 'personality.sosyalKelebek',
    descKey: 'personality.sosyalKelebekDesc',
    traitsKey: 'personality.sosyalKelebekTraits',
  },
  kucakAyisi: {
    type: 'kucakAyisi',
    emoji: '🧸',
    nameKey: 'personality.kucakAyisi',
    descKey: 'personality.kucakAyisiDesc',
    traitsKey: 'personality.kucakAyisiTraits',
  },
  enerjiTopu: {
    type: 'enerjiTopu',
    emoji: '⚡',
    nameKey: 'personality.enerjiTopu',
    descKey: 'personality.enerjiTopuDesc',
    traitsKey: 'personality.enerjiTopuTraits',
  },
  merakliKasif: {
    type: 'merakliKasif',
    emoji: '🔍',
    nameKey: 'personality.merakliKasif',
    descKey: 'personality.merakliKasifDesc',
    traitsKey: 'personality.merakliKasifTraits',
  },
  utangacTatli: {
    type: 'utangacTatli',
    emoji: '🌸',
    nameKey: 'personality.utangacTatli',
    descKey: 'personality.utangacTatliDesc',
    traitsKey: 'personality.utangacTatliTraits',
  },
  asilPrenses: {
    type: 'asilPrenses',
    emoji: '👑',
    nameKey: 'personality.asilPrenses',
    descKey: 'personality.asilPrensesDesc',
    traitsKey: 'personality.asilPrensesTraits',
  },
  sadikKoruyucu: {
    type: 'sadikKoruyucu',
    emoji: '🛡️',
    nameKey: 'personality.sadikKoruyucu',
    descKey: 'personality.sadikKoruyucuDesc',
    traitsKey: 'personality.sadikKoruyucuTraits',
  },
  merakliGozlemci: {
    type: 'merakliGozlemci',
    emoji: '🔎',
    nameKey: 'personality.merakliGozlemci',
    descKey: 'personality.merakliGozlemciDesc',
    traitsKey: 'personality.merakliGozlemciTraits',
  },
  kesifci: {
    type: 'kesifci',
    emoji: '🧭',
    nameKey: 'personality.kesifci',
    descKey: 'personality.kesifciDesc',
    traitsKey: 'personality.kesifciTraits',
  },
  yaramazMaceraci: {
    type: 'yaramazMaceraci',
    emoji: '🦝',
    nameKey: 'personality.yaramazMaceraci',
    descKey: 'personality.yaramazMaceraciDesc',
    traitsKey: 'personality.yaramazMaceraciTraits',
  },
  ilgiOdagi: {
    type: 'ilgiOdagi',
    emoji: '🌟',
    nameKey: 'personality.ilgiOdagi',
    descKey: 'personality.ilgiOdagiDesc',
    traitsKey: 'personality.ilgiOdagiTraits',
  },
  konuskan: {
    type: 'konuskan',
    emoji: '🗣️',
    nameKey: 'personality.konuskan',
    descKey: 'personality.konuskanDesc',
    traitsKey: 'personality.konuskanTraits',
  },
};

// answers: array of 8 selected option keys ('a' | 'b' | 'c' | 'd')
export const calculatePersonalityType = (answers: string[]): PersonalityType => {
  const votes: Record<PersonalityType, number> = {
    boldLider: 0,
    sosyalKelebek: 0,
    kucakAyisi: 0,
    enerjiTopu: 0,
    merakliKasif: 0,
    utangacTatli: 0,
    asilPrenses: 0,
    sadikKoruyucu: 0,
    merakliGozlemci: 0,
    kesifci: 0,
    yaramazMaceraci: 0,
    ilgiOdagi: 0,
    konuskan: 0,
  };

  answers.forEach((answerKey, questionIndex) => {
    const question = PERSONALITY_QUESTIONS[questionIndex];
    if (!question) return;
    const option = question.options.find((o) => o.key === answerKey);
    if (!option) return;
    option.votes.forEach((type) => {
      votes[type]++;
    });
  });

  // Find the type with highest votes; ties broken by order in ALL_PERSONALITY_TYPES
  let winner: PersonalityType = ALL_PERSONALITY_TYPES[0];
  let maxVotes = -1;
  for (const type of ALL_PERSONALITY_TYPES) {
    if (votes[type] > maxVotes) {
      maxVotes = votes[type];
      winner = type;
    }
  }

  return winner;
};

// Parse traits string (pipe-separated) into an array
export const getTraits = (traitsString: string): string[] =>
  traitsString.split('|').filter(Boolean);
