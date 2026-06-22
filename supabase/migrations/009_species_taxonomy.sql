-- 009_species_taxonomy.sql
-- Expand pets.species to cover the full pet taxonomy (cats/dogs/exotics/birds/farm animals/etc.)

ALTER TABLE public.pets DROP CONSTRAINT IF EXISTS pets_species_check;

ALTER TABLE public.pets ADD CONSTRAINT pets_species_check CHECK (
  species IN (
    'dog', 'cat', 'rabbit', 'hamster', 'budgie', 'parrot', 'guinea_pig',
    'pigeon', 'turtle', 'lizard', 'snake', 'amphibian', 'arthropod',
    'poultry', 'songbird', 'rat', 'ferret', 'horse', 'farm_animal',
    'aquarium_fish', 'shrimp_snail', 'bird', 'other'
  )
);
