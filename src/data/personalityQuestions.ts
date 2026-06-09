import { PersonalityType } from '../types/database';

export interface AnswerOption {
  key: string;
  i18nKey: string;
  votes: PersonalityType[];
}

export interface Question {
  id: string;
  i18nKey: string;
  options: AnswerOption[];
}

export const PERSONALITY_QUESTIONS: Question[] = [
  {
    id: 'q1',
    i18nKey: 'personality.q1',
    options: [
      { key: 'a', i18nKey: 'personality.q1a', votes: ['enerjiTopu', 'sosyalKelebek'] },
      { key: 'b', i18nKey: 'personality.q1b', votes: ['boldLider', 'sadikKoruyucu'] },
      { key: 'c', i18nKey: 'personality.q1c', votes: ['asilPrenses', 'kucakAyisi'] },
      { key: 'd', i18nKey: 'personality.q1d', votes: ['utangacTatli', 'merakliKasif'] },
    ],
  },
  {
    id: 'q2',
    i18nKey: 'personality.q2',
    options: [
      { key: 'a', i18nKey: 'personality.q2a', votes: ['enerjiTopu'] },
      { key: 'b', i18nKey: 'personality.q2b', votes: ['merakliKasif'] },
      { key: 'c', i18nKey: 'personality.q2c', votes: ['sosyalKelebek', 'enerjiTopu'] },
      { key: 'd', i18nKey: 'personality.q2d', votes: ['sadikKoruyucu', 'kucakAyisi'] },
    ],
  },
  {
    id: 'q3',
    i18nKey: 'personality.q3',
    options: [
      { key: 'a', i18nKey: 'personality.q3a', votes: ['sosyalKelebek', 'enerjiTopu'] },
      { key: 'b', i18nKey: 'personality.q3b', votes: ['utangacTatli', 'asilPrenses'] },
      { key: 'c', i18nKey: 'personality.q3c', votes: ['boldLider', 'sadikKoruyucu'] },
      { key: 'd', i18nKey: 'personality.q3d', votes: ['merakliKasif', 'utangacTatli'] },
    ],
  },
  {
    id: 'q4',
    i18nKey: 'personality.q4',
    options: [
      { key: 'a', i18nKey: 'personality.q4a', votes: ['enerjiTopu', 'sosyalKelebek'] },
      { key: 'b', i18nKey: 'personality.q4b', votes: ['kucakAyisi', 'asilPrenses'] },
      { key: 'c', i18nKey: 'personality.q4c', votes: ['merakliKasif', 'sadikKoruyucu'] },
      { key: 'd', i18nKey: 'personality.q4d', votes: ['kucakAyisi'] },
    ],
  },
  {
    id: 'q5',
    i18nKey: 'personality.q5',
    options: [
      { key: 'a', i18nKey: 'personality.q5a', votes: ['asilPrenses', 'kucakAyisi'] },
      { key: 'b', i18nKey: 'personality.q5b', votes: ['sadikKoruyucu', 'utangacTatli'] },
      { key: 'c', i18nKey: 'personality.q5c', votes: ['enerjiTopu', 'boldLider'] },
      { key: 'd', i18nKey: 'personality.q5d', votes: ['kucakAyisi', 'asilPrenses'] },
    ],
  },
  {
    id: 'q6',
    i18nKey: 'personality.q6',
    options: [
      { key: 'a', i18nKey: 'personality.q6a', votes: ['enerjiTopu', 'sosyalKelebek'] },
      { key: 'b', i18nKey: 'personality.q6b', votes: ['utangacTatli', 'asilPrenses'] },
      { key: 'c', i18nKey: 'personality.q6c', votes: ['asilPrenses'] },
      { key: 'd', i18nKey: 'personality.q6d', votes: ['merakliKasif', 'enerjiTopu'] },
    ],
  },
  {
    id: 'q7',
    i18nKey: 'personality.q7',
    options: [
      { key: 'a', i18nKey: 'personality.q7a', votes: ['enerjiTopu', 'boldLider'] },
      { key: 'b', i18nKey: 'personality.q7b', votes: ['merakliKasif'] },
      { key: 'c', i18nKey: 'personality.q7c', votes: ['asilPrenses'] },
      { key: 'd', i18nKey: 'personality.q7d', votes: ['sadikKoruyucu', 'boldLider'] },
    ],
  },
  {
    id: 'q8',
    i18nKey: 'personality.q8',
    options: [
      { key: 'a', i18nKey: 'personality.q8a', votes: ['boldLider'] },
      { key: 'b', i18nKey: 'personality.q8b', votes: ['kucakAyisi', 'utangacTatli'] },
      { key: 'c', i18nKey: 'personality.q8c', votes: ['asilPrenses', 'merakliKasif'] },
      { key: 'd', i18nKey: 'personality.q8d', votes: ['sosyalKelebek', 'enerjiTopu'] },
    ],
  },
];

export const ALL_PERSONALITY_TYPES: PersonalityType[] = [
  'boldLider',
  'sosyalKelebek',
  'kucakAyisi',
  'enerjiTopu',
  'merakliKasif',
  'utangacTatli',
  'asilPrenses',
  'sadikKoruyucu',
];
