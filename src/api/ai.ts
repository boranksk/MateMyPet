import { supabase } from './supabase';
import { Pet } from '../types/database';

export interface BreedAnalysis {
  description: string;
  characteristics: string[];
  possibleColors: string[];
  estimatedSize: string;
}

export interface PuppyPreviewCacheRow {
  id: string;
  pet1_id: string;
  pet2_id: string;
  description: string;
  characteristics: string[];
  possible_colors: string[];
  estimated_size: string;
  created_at: string;
}

// Fetch from cache first — the pair is stored with the smaller ID first for deduplication
const getCachedPreview = async (
  pet1Id: string,
  pet2Id: string
): Promise<BreedAnalysis | null> => {
  const [a, b] = [pet1Id, pet2Id].sort();
  const { data } = await supabase
    .from('puppy_previews')
    .select('*')
    .eq('pet1_id', a)
    .eq('pet2_id', b)
    .single();

  if (!data) return null;
  const row = data as PuppyPreviewCacheRow;
  return {
    description: row.description,
    characteristics: row.characteristics,
    possibleColors: row.possible_colors,
    estimatedSize: row.estimated_size,
  };
};

const saveCachedPreview = async (
  pet1Id: string,
  pet2Id: string,
  analysis: BreedAnalysis
): Promise<void> => {
  const [a, b] = [pet1Id, pet2Id].sort();
  await supabase.from('puppy_previews').upsert({
    pet1_id: a,
    pet2_id: b,
    description: analysis.description,
    characteristics: analysis.characteristics,
    possible_colors: analysis.possibleColors,
    estimated_size: analysis.estimatedSize,
  });
};

// Calls the Supabase Edge Function which holds the ANTHROPIC_API_KEY server-side
export const analyzeBreedCompatibility = async (
  pet1: Pet,
  pet2: Pet
): Promise<BreedAnalysis> => {
  // Try cache first
  const cached = await getCachedPreview(pet1.id, pet2.id);
  if (cached) return cached;

  const { data, error } = await supabase.functions.invoke('breed-analysis', {
    body: {
      pet1: {
        name: pet1.name,
        species: pet1.species,
        breed: pet1.breed,
        size: pet1.size,
        personality_tags: pet1.personality_tags,
        is_vaccinated: pet1.is_vaccinated,
      },
      pet2: {
        name: pet2.name,
        species: pet2.species,
        breed: pet2.breed,
        size: pet2.size,
        personality_tags: pet2.personality_tags,
        is_vaccinated: pet2.is_vaccinated,
      },
    },
  });

  if (error) throw new Error(error.message);
  const analysis = data as BreedAnalysis;

  // Fire-and-forget cache save
  saveCachedPreview(pet1.id, pet2.id, analysis).catch(() => {
    // cache failure is non-fatal
  });

  return analysis;
};
