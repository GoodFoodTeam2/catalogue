/**
 * Codes des 14 allergènes à déclaration obligatoire (règlement UE n° 1169/2011, annexe II).
 * Ils servent de clé naturelle stable à la table `allergens`.
 */
export enum AllergenCode {
  GLUTEN = 'gluten',
  CRUSTACEANS = 'crustaceans',
  EGGS = 'eggs',
  FISH = 'fish',
  PEANUTS = 'peanuts',
  SOYBEANS = 'soybeans',
  MILK = 'milk',
  NUTS = 'nuts',
  CELERY = 'celery',
  MUSTARD = 'mustard',
  SESAME = 'sesame',
  SULPHITES = 'sulphites',
  LUPIN = 'lupin',
  MOLLUSCS = 'molluscs',
}

/** Libellés français affichés sur la carte. */
export const ALLERGEN_NAMES: Record<AllergenCode, string> = {
  [AllergenCode.GLUTEN]: 'Gluten',
  [AllergenCode.CRUSTACEANS]: 'Crustacés',
  [AllergenCode.EGGS]: 'Œufs',
  [AllergenCode.FISH]: 'Poissons',
  [AllergenCode.PEANUTS]: 'Arachides',
  [AllergenCode.SOYBEANS]: 'Soja',
  [AllergenCode.MILK]: 'Lait',
  [AllergenCode.NUTS]: 'Fruits à coque',
  [AllergenCode.CELERY]: 'Céleri',
  [AllergenCode.MUSTARD]: 'Moutarde',
  [AllergenCode.SESAME]: 'Graines de sésame',
  [AllergenCode.SULPHITES]: 'Anhydride sulfureux et sulfites',
  [AllergenCode.LUPIN]: 'Lupin',
  [AllergenCode.MOLLUSCS]: 'Mollusques',
};
