import { PetSpecies } from '../types/database';

export interface SpeciesDef {
  key: PetSpecies;
  /** Shown directly in the species grid; false = only reachable via "Diğer" */
  isPrimary: boolean;
  /** True = breed is a soft preference (same biological species, can interbreed).
   *  False = the "breed" list actually covers distinct species/groups that cannot
   *  interbreed, so it is enforced as a hard match requirement (like species itself). */
  crossbreedable: boolean;
  /** Breed/sub-type keys, namespaced per species. 'breeds.other' is appended automatically. */
  breeds: string[];
}

export const SPECIES_LIST: SpeciesDef[] = [
  { key: 'cat', isPrimary: true, crossbreedable: true, breeds: [
    'cat_tekir', 'cat_british', 'cat_scottish', 'cat_van', 'cat_ankara', 'cat_persian',
    'cat_siamese', 'cat_maine_coon', 'cat_sphynx', 'cat_russian_blue', 'cat_bengal', 'cat_ragdoll',
  ] },
  { key: 'dog', isPrimary: true, crossbreedable: true, breeds: [
    'dog_kangal', 'dog_anadolu_coban', 'dog_golden', 'dog_labrador', 'dog_akita', 'dog_german_shepherd',
    'dog_pitbull', 'dog_rottweiler', 'dog_chihuahua', 'dog_poodle', 'dog_husky', 'dog_boxer',
    'dog_pomeranian', 'dog_bulldog',
  ] },
  { key: 'rabbit', isPrimary: true, crossbreedable: true, breeds: [
    'rabbit_holland_lop', 'rabbit_angora', 'rabbit_new_zealand', 'rabbit_flemish_giant', 'rabbit_rex',
  ] },
  { key: 'hamster', isPrimary: true, crossbreedable: false, breeds: [
    'hamster_syrian', 'hamster_dwarf', 'hamster_roborovski', 'hamster_chinese',
  ] },
  { key: 'budgie', isPrimary: true, crossbreedable: true, breeds: [
    'budgie_standard', 'budgie_english',
  ] },
  { key: 'parrot', isPrimary: true, crossbreedable: false, breeds: [
    'parrot_cockatiel', 'parrot_african_grey', 'parrot_amazon', 'parrot_macaw', 'parrot_lori', 'parrot_konur',
  ] },
  { key: 'guinea_pig', isPrimary: true, crossbreedable: true, breeds: [
    'guinea_pig_american', 'guinea_pig_abyssinian', 'guinea_pig_peruvian', 'guinea_pig_skinny',
  ] },

  // "Diğer" — secondary categories
  { key: 'pigeon', isPrimary: false, crossbreedable: true, breeds: [
    'pigeon_posta', 'pigeon_taklaci', 'pigeon_hunkari', 'pigeon_dewlap', 'pigeon_modena',
  ] },
  { key: 'turtle', isPrimary: false, crossbreedable: false, breeds: [
    'turtle_land', 'turtle_water',
  ] },
  { key: 'lizard', isPrimary: false, crossbreedable: false, breeds: [
    'lizard_gecko', 'lizard_iguana', 'lizard_bearded_dragon', 'lizard_chameleon',
  ] },
  { key: 'snake', isPrimary: false, crossbreedable: false, breeds: [
    'snake_corn', 'snake_ball_python', 'snake_king', 'snake_boa',
  ] },
  { key: 'amphibian', isPrimary: false, crossbreedable: false, breeds: [
    'amphibian_axolotl', 'amphibian_pacman_frog', 'amphibian_tree_frog',
  ] },
  { key: 'arthropod', isPrimary: false, crossbreedable: false, breeds: [
    'arthropod_tarantula', 'arthropod_scorpion', 'arthropod_mantis',
  ] },
  { key: 'poultry', isPrimary: false, crossbreedable: false, breeds: [
    'poultry_chicken', 'poultry_duck', 'poultry_goose', 'poultry_pheasant', 'poultry_turkey',
  ] },
  { key: 'songbird', isPrimary: false, crossbreedable: false, breeds: [
    'songbird_canary', 'songbird_goldfinch', 'songbird_siskin', 'songbird_nightingale',
  ] },
  { key: 'rat', isPrimary: false, crossbreedable: false, breeds: [
    'rat_fancy_rat', 'rat_fancy_mouse',
  ] },
  { key: 'ferret', isPrimary: false, crossbreedable: true, breeds: [
    'ferret_sable', 'ferret_albino', 'ferret_panda',
  ] },
  { key: 'horse', isPrimary: false, crossbreedable: true, breeds: [
    'horse_arabian', 'horse_thoroughbred', 'horse_akhal_teke', 'horse_andalusian', 'horse_rahvan', 'horse_karacabey',
  ] },
  { key: 'farm_animal', isPrimary: false, crossbreedable: false, breeds: [
    'farm_goat', 'farm_sheep', 'farm_llama', 'farm_cattle', 'farm_buffalo', 'farm_donkey',
  ] },
  { key: 'aquarium_fish', isPrimary: false, crossbreedable: false, breeds: [
    'fish_betta', 'fish_cichlid', 'fish_guppy',
  ] },
  { key: 'shrimp_snail', isPrimary: false, crossbreedable: false, breeds: [
    'shrimp_shrimp', 'shrimp_snail',
  ] },

  // Catch-all for anything that doesn't fit above
  { key: 'other', isPrimary: false, crossbreedable: true, breeds: [] },
];

export const PRIMARY_SPECIES = SPECIES_LIST.filter((s) => s.isPrimary);
export const SECONDARY_SPECIES = SPECIES_LIST.filter((s) => !s.isPrimary);

export const getSpeciesDef = (species: PetSpecies): SpeciesDef | undefined =>
  SPECIES_LIST.find((s) => s.key === species);
