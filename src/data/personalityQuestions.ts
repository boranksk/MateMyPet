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
  {
    id: 'q9',
    i18nKey: 'personality.q9',
    options: [
      { key: 'a', i18nKey: 'personality.q9a', votes: ['kesifci'] },
      { key: 'b', i18nKey: 'personality.q9b', votes: ['merakliGozlemci'] },
      { key: 'c', i18nKey: 'personality.q9c', votes: ['asilPrenses'] },
      { key: 'd', i18nKey: 'personality.q9d', votes: ['ilgiOdagi'] },
    ],
  },
  {
    id: 'q10',
    i18nKey: 'personality.q10',
    options: [
      { key: 'a', i18nKey: 'personality.q10a', votes: ['yaramazMaceraci'] },
      { key: 'b', i18nKey: 'personality.q10b', votes: ['kucakAyisi'] },
      { key: 'c', i18nKey: 'personality.q10c', votes: ['konuskan'] },
      { key: 'd', i18nKey: 'personality.q10d', votes: ['merakliGozlemci'] },
    ],
  },
  {
    id: 'q11',
    i18nKey: 'personality.q11',
    options: [
      { key: 'a', i18nKey: 'personality.q11a', votes: ['konuskan'] },
      { key: 'b', i18nKey: 'personality.q11b', votes: ['sadikKoruyucu'] },
      { key: 'c', i18nKey: 'personality.q11c', votes: ['kesifci'] },
      { key: 'd', i18nKey: 'personality.q11d', votes: ['yaramazMaceraci'] },
    ],
  },
  {
    id: 'q12',
    i18nKey: 'personality.q12',
    options: [
      { key: 'a', i18nKey: 'personality.q12a', votes: ['ilgiOdagi'] },
      { key: 'b', i18nKey: 'personality.q12b', votes: ['merakliGozlemci'] },
      { key: 'c', i18nKey: 'personality.q12c', votes: ['utangacTatli'] },
      { key: 'd', i18nKey: 'personality.q12d', votes: ['konuskan'] },
    ],
  },
  {
    id: 'q13',
    i18nKey: 'personality.q13',
    options: [
      { key: 'a', i18nKey: 'personality.q13a', votes: ['kesifci'] },
      { key: 'b', i18nKey: 'personality.q13b', votes: ['yaramazMaceraci'] },
      { key: 'c', i18nKey: 'personality.q13c', votes: ['ilgiOdagi'] },
      { key: 'd', i18nKey: 'personality.q13d', votes: ['merakliGozlemci'] },
    ],
  },
  {
    id: 'q14',
    i18nKey: 'personality.q14',
    options: [
      { key: 'a', i18nKey: 'personality.q14a', votes: ['konuskan'] },
      { key: 'b', i18nKey: 'personality.q14b', votes: ['sadikKoruyucu'] },
      { key: 'c', i18nKey: 'personality.q14c', votes: ['ilgiOdagi'] },
      { key: 'd', i18nKey: 'personality.q14d', votes: ['utangacTatli'] },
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
  'merakliGozlemci',
  'kesifci',
  'yaramazMaceraci',
  'ilgiOdagi',
  'konuskan',
];
