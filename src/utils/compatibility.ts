import { Pet, PersonalityTag, PetSize } from '../types/database';
import { calculateAge } from './date';
import { getSpeciesDef } from '../data/species';

export interface CompatibilityBreakdownResult {
  breed: number;
  age: number;
  size: number;
  health: number;
  personality: number;
  distance: number;
}

export interface CompatibilityResult {
  total: number;
  breakdown: CompatibilityBreakdownResult;
  isSameSpecies: boolean;
}

// Known small/medium/large breed keywords for rough grouping
const BREED_GROUPS: Record<'small' | 'medium' | 'large', string[]> = {
  small: ['chihuahua', 'pomeranian', 'maltese', 'yorkie', 'shih tzu', 'toy poodle', 'dachshund', 'pinscher', 'papillon'],
  medium: ['beagle', 'cocker spaniel', 'border collie', 'poodle', 'bulldog', 'corgi', 'whippet', 'basenji'],
  large: ['golden retriever', 'labrador', 'german shepherd', 'husky', 'rottweiler', 'doberman', 'dalmatian', 'boxer'],
};

// Personality pairs that complement each other well
const COMPATIBLE_PAIRS: Array<[PersonalityTag, PersonalityTag]> = [
  ['playful', 'energetic'],
  ['playful', 'social'],
  ['calm', 'gentle'],
  ['energetic', 'social'],
  ['gentle', 'calm'],
  ['gentle', 'shy'],
  ['protective', 'calm'],
  ['social', 'playful'],
];

const SIZE_ORDER: PetSize[] = ['small', 'medium', 'large'];

function getBreedGroup(breed: string): 'small' | 'medium' | 'large' | null {
  const lower = breed.toLowerCase();
  for (const [group, keywords] of Object.entries(BREED_GROUPS)) {
    if (keywords.some((k) => lower.includes(k))) {
      return group as 'small' | 'medium' | 'large';
    }
  }
  return null;
}

function breedScore(a: string | null, b: string | null): number {
  if (!a || !b) return 50; // unknown breed → neutral
  const al = a.toLowerCase();
  const bl = b.toLowerCase();
  if (al === bl) return 100;

  const groupA = getBreedGroup(al);
  const groupB = getBreedGroup(bl);

  if (groupA && groupB) {
    if (groupA === groupB) return 70; // same group
    // adjacent group
    const gi = ['small', 'medium', 'large'];
    if (Math.abs(gi.indexOf(groupA) - gi.indexOf(groupB)) === 1) return 50;
    return 30;
  }

  return 40; // can't determine — moderate
}

function ageScore(dobA: string | null, dobB: string | null): number {
  const { years: ay, months: am } = calculateAge(dobA);
  const { years: by, months: bm } = calculateAge(dobB);
  const diffMonths = Math.abs(ay * 12 + am - (by * 12 + bm));
  if (diffMonths <= 6) return 100;
  if (diffMonths <= 12) return 85;
  if (diffMonths <= 24) return 65;
  if (diffMonths <= 48) return 40;
  return 15;
}

function sizeScore(a: PetSize, b: PetSize): number {
  const diff = Math.abs(SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b));
  if (diff === 0) return 100;
  if (diff === 1) return 60;
  return 20;
}

function healthScore(a: Pet, b: Pet): number {
  let score = 0;
  if (a.is_vaccinated && b.is_vaccinated) score += 60;
  else if (a.is_vaccinated || b.is_vaccinated) score += 30;
  if (a.is_neutered && b.is_neutered) score += 25;
  else if (a.is_neutered || b.is_neutered) score += 10;
  if (a.is_verified || b.is_verified) score += 15;
  return Math.min(100, score);
}

function personalityScore(tagsA: PersonalityTag[], tagsB: PersonalityTag[]): number {
  if (tagsA.length === 0 || tagsB.length === 0) return 50;

  let pairMatches = 0;
  for (const [t1, t2] of COMPATIBLE_PAIRS) {
    if (
      (tagsA.includes(t1) && tagsB.includes(t2)) ||
      (tagsA.includes(t2) && tagsB.includes(t1))
    ) {
      pairMatches++;
    }
  }

  const shared = tagsA.filter((t) => tagsB.includes(t)).length;
  return Math.min(100, pairMatches * 20 + shared * 15 + 20);
}

function distanceScore(distanceKm: number | null): number {
  if (distanceKm === null) return 50;
  if (distanceKm <= 5) return 100;
  if (distanceKm <= 15) return 80;
  if (distanceKm <= 30) return 60;
  if (distanceKm <= 50) return 40;
  return 20;
}

export const calculateCompatibility = (
  pet1: Pet,
  pet2: Pet,
  distanceKm: number | null = null
): CompatibilityResult => {
  const speciesDef = getSpeciesDef(pet1.species);
  // Different species can never produce offspring. For "umbrella" categories
  // (e.g. Lizard covering Gecko/Iguana/Bearded Dragon), the breed field is
  // actually a distinct species too, so it's checked the same way.
  const isCompatibleGroup =
    pet1.species === pet2.species &&
    (speciesDef?.crossbreedable !== false || pet1.breed === pet2.breed);

  if (!isCompatibleGroup) {
    return {
      total: 0,
      breakdown: { breed: 0, age: 0, size: 0, health: 0, personality: 0, distance: 0 },
      isSameSpecies: false,
    };
  }

  const breakdown: CompatibilityBreakdownResult = {
    breed: breedScore(pet1.breed, pet2.breed),
    age: ageScore(pet1.dob, pet2.dob),
    size: sizeScore(pet1.size, pet2.size),
    health: healthScore(pet1, pet2),
    personality: personalityScore(pet1.personality_tags, pet2.personality_tags),
    distance: distanceScore(distanceKm),
  };

  // Weights: breed 30%, age 20%, size 15%, health 15%, personality 10%, distance 10%
  const total = Math.round(
    breakdown.breed * 0.3 +
      breakdown.age * 0.2 +
      breakdown.size * 0.15 +
      breakdown.health * 0.15 +
      breakdown.personality * 0.1 +
      breakdown.distance * 0.1
  );

  return { total, breakdown, isSameSpecies: true };
};

export const getCompatibilityColor = (score: number): string => {
  if (score >= 80) return '#00C851';
  if (score >= 50) return '#FFD700';
  if (score >= 30) return '#FF8C00';
  return '#FF4458';
};

export const getCompatibilityLabel = (score: number, t: (key: string) => string): string => {
  if (score >= 80) return t('compatibility.excellent');
  if (score >= 50) return t('compatibility.good');
  if (score >= 30) return t('compatibility.fair');
  return t('compatibility.low');
};
