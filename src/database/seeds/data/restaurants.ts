/**
 * Restaurants de développement.
 *
 * Les `id` et `ownerUserId` sont fixes (UUID v7) pour que les autres services
 * (Auth, Commande, Livraison) puissent utiliser les mêmes restaurants et franchisés
 * dans leurs propres jeux de données. Coordonnées fictives : téléphones dans les
 * plages réservées à la fiction, e-mails sur le domaine réservé `.example`.
 */
export interface SeedOpeningSlot {
  /** Jours ISO 8601 : 1 = lundi ... 7 = dimanche. */
  days: number[];
  opensAt: string;
  closesAt: string;
}

export interface SeedRestaurant {
  id: string;
  ownerUserId: string;
  slug: string;
  name: string;
  description: string;
  cityName: string;
  addressLine1: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  phone: string;
  priceRange: 1 | 2 | 3;
  deliveryFeeCents: number;
  minimumOrderCents: number;
  preparationMinutes: number;
  cuisineTypeSlugs: string[];
  openingHours: SeedOpeningSlot[];
}

const EVERY_DAY = [1, 2, 3, 4, 5, 6, 7];
const TUESDAY_TO_SATURDAY = [2, 3, 4, 5, 6];
const TUESDAY_TO_SUNDAY = [2, 3, 4, 5, 6, 7];
const MONDAY_TO_SATURDAY = [1, 2, 3, 4, 5, 6];
const MONDAY_TO_FRIDAY = [1, 2, 3, 4, 5];

/** Services du midi et du soir sur les mêmes jours. */
function lunchAndDinner(
  days: number[],
  lunch: [string, string],
  dinner: [string, string],
): SeedOpeningSlot[] {
  return [
    { days, opensAt: lunch[0], closesAt: lunch[1] },
    { days, opensAt: dinner[0], closesAt: dinner[1] },
  ];
}

export const SEED_RESTAURANTS: SeedRestaurant[] = [
  {
    id: '01a181e3-dd30-7db8-8a61-f34334033828',
    ownerUserId: '01a181e3-dd3a-7c71-baf9-9da362906a43',
    slug: 'le-comptoir-d-oberkampf',
    name: "Le Comptoir d'Oberkampf",
    description:
      'Bistrot parisien de quartier : cuisine du marché, viandes maturées et desserts de grand-mère.',
    cityName: 'Paris',
    addressLine1: '112 rue Oberkampf',
    postalCode: '75011',
    latitude: 48.8659,
    longitude: 2.3788,
    phone: '+33199001201',
    priceRange: 2,
    deliveryFeeCents: 299,
    minimumOrderCents: 1500,
    preparationMinutes: 25,
    cuisineTypeSlugs: ['francaise', 'bistrot'],
    openingHours: [
      ...lunchAndDinner(
        TUESDAY_TO_SATURDAY,
        ['12:00', '14:30'],
        ['19:00', '22:30'],
      ),
      { days: [7], opensAt: '12:00', closesAt: '15:00' },
    ],
  },
  {
    id: '01a181e3-dd31-7e29-9d15-9576ddfadac7',
    ownerUserId: '01a181e3-dd3b-74ca-8446-99849c3b3dc9',
    slug: 'les-gones-gourmands',
    name: 'Les Gones Gourmands',
    description:
      'Bouchon lyonnais de la presqu’île : quenelles, tablier de sapeur et tarte aux pralines.',
    cityName: 'Lyon',
    addressLine1: '18 rue Mercière',
    postalCode: '69002',
    latitude: 45.7625,
    longitude: 4.8325,
    phone: '+33199001202',
    priceRange: 2,
    deliveryFeeCents: 249,
    minimumOrderCents: 1500,
    preparationMinutes: 25,
    cuisineTypeSlugs: ['francaise', 'specialites-regionales'],
    openingHours: lunchAndDinner(
      MONDAY_TO_SATURDAY,
      ['11:45', '14:00'],
      ['19:00', '22:00'],
    ),
  },
  {
    id: '01a181e3-dd32-791c-842a-350b72e23247',
    ownerUserId: '01a181e3-dd3c-78f4-9f46-7a3ee8cb32cd',
    slug: 'l-estaminet-du-vieux-lille',
    name: "L'Estaminet du Vieux-Lille",
    description:
      'Estaminet chaleureux : welsh, carbonade et potjevleesch, comme dans le Nord.',
    cityName: 'Lille',
    addressLine1: '23 rue de la Monnaie',
    postalCode: '59800',
    latitude: 50.6406,
    longitude: 3.0634,
    phone: '+33199001203',
    priceRange: 2,
    deliveryFeeCents: 199,
    minimumOrderCents: 1200,
    preparationMinutes: 20,
    cuisineTypeSlugs: ['francaise', 'specialites-regionales'],
    openingHours: lunchAndDinner(
      TUESDAY_TO_SUNDAY,
      ['12:00', '14:30'],
      ['18:30', '22:30'],
    ),
  },
  {
    id: '01a181e3-dd33-76e5-9c0e-80e35926d2d9',
    ownerUserId: '01a181e3-dd3d-759b-ba17-4cc09a61f8d5',
    slug: 'aloha-chartrons',
    name: 'Aloha Chartrons',
    description:
      'Poké bowls à composer, poissons marinés minute et options 100 % végétales.',
    cityName: 'Bordeaux',
    addressLine1: '58 rue Notre-Dame',
    postalCode: '33000',
    latitude: 44.852,
    longitude: -0.5705,
    phone: '+33199001204',
    priceRange: 1,
    deliveryFeeCents: 149,
    minimumOrderCents: 1000,
    preparationMinutes: 15,
    cuisineTypeSlugs: ['poke', 'healthy'],
    openingHours: lunchAndDinner(
      EVERY_DAY,
      ['11:30', '15:00'],
      ['18:30', '22:00'],
    ),
  },
  {
    id: '01a181e3-dd34-7e3a-a442-f17bd638462b',
    ownerUserId: '01a181e3-dd3e-7a0f-bf1a-b1a03a493869',
    slug: 'trattoria-graslin',
    name: 'Trattoria Graslin',
    description:
      'Pâtes fraîches maison et pizzas napolitaines cuites au feu de bois.',
    cityName: 'Nantes',
    addressLine1: '5 rue Racine',
    postalCode: '44000',
    latitude: 47.2126,
    longitude: -1.5624,
    phone: '+33199001205',
    priceRange: 2,
    deliveryFeeCents: 199,
    minimumOrderCents: 1500,
    preparationMinutes: 25,
    cuisineTypeSlugs: ['italienne'],
    openingHours: lunchAndDinner(
      TUESDAY_TO_SUNDAY,
      ['12:00', '14:30'],
      ['19:00', '23:00'],
    ),
  },
  {
    id: '01a181e3-dd35-70cf-b0d0-93e55d819966',
    ownerUserId: '01a181e3-dd3f-7625-a083-01d0155d93f9',
    slug: 'sous-le-soleil-du-panier',
    name: 'Sous le Soleil du Panier',
    description:
      'Cuisine méditerranéenne du quartier du Panier : panisses, poissons grillés, mezze.',
    cityName: 'Marseille',
    addressLine1: '14 rue du Panier',
    postalCode: '13002',
    latitude: 43.2983,
    longitude: 5.3678,
    phone: '+33199001206',
    priceRange: 2,
    deliveryFeeCents: 249,
    minimumOrderCents: 1500,
    preparationMinutes: 25,
    cuisineTypeSlugs: ['mediterraneenne', 'specialites-regionales'],
    openingHours: lunchAndDinner(
      EVERY_DAY,
      ['12:00', '15:00'],
      ['19:00', '23:00'],
    ),
  },
  {
    id: '01a181e3-dd36-735f-8c45-f1c0669670fe',
    ownerUserId: '01a181e3-dd40-7f7a-b7c4-3a8f6a2b5b04',
    slug: 'smash-capitole',
    name: 'Smash Capitole',
    description:
      'Smash burgers au bœuf français, frites fraîches et milkshakes, en service continu.',
    cityName: 'Toulouse',
    addressLine1: '9 rue du Taur',
    postalCode: '31000',
    latitude: 43.6057,
    longitude: 1.4425,
    phone: '+33199001207',
    priceRange: 1,
    deliveryFeeCents: 99,
    minimumOrderCents: 1000,
    preparationMinutes: 15,
    cuisineTypeSlugs: ['burgers', 'street-food'],
    openingHours: [{ days: EVERY_DAY, opensAt: '11:00', closesAt: '23:00' }],
  },
  {
    id: '01a181e3-dd37-76a9-bdd1-b8b60bc0ffe4',
    ownerUserId: '01a181e3-dd41-7a24-b712-d0d74a73fa8a',
    slug: 'brasserie-flagey',
    name: 'Brasserie Flagey',
    description:
      'Grande brasserie belge face à l’étang d’Ixelles : moules-frites, carbonnade et gaufres.',
    cityName: 'Bruxelles',
    addressLine1: 'Place Eugène Flagey 18',
    postalCode: '1050',
    latitude: 50.8276,
    longitude: 4.3723,
    phone: '+3220000118',
    priceRange: 2,
    deliveryFeeCents: 299,
    minimumOrderCents: 1500,
    preparationMinutes: 25,
    cuisineTypeSlugs: ['belge', 'francaise'],
    openingHours: [{ days: EVERY_DAY, opensAt: '11:30', closesAt: '23:00' }],
  },
  {
    id: '01a181e3-dd38-76c9-8194-63e77e7be4eb',
    ownerUserId: '01a181e3-dd42-735a-b43a-6fa5c84ae1ce',
    slug: 'sakura-liege',
    name: 'Sakura Liège',
    description:
      'Sushis, makis et ramen préparés à la commande par notre chef japonais.',
    cityName: 'Liège',
    addressLine1: "Rue Pont d'Avroy 32",
    postalCode: '4000',
    latitude: 50.6412,
    longitude: 5.5696,
    phone: '+3240000132',
    priceRange: 2,
    deliveryFeeCents: 249,
    minimumOrderCents: 1500,
    preparationMinutes: 30,
    cuisineTypeSlugs: ['japonaise', 'sushi'],
    openingHours: lunchAndDinner(
      TUESDAY_TO_SUNDAY,
      ['11:30', '14:00'],
      ['18:00', '22:30'],
    ),
  },
  {
    id: '01a181e3-dd39-729c-9d63-ba0e9832002c',
    ownerUserId: '01a181e3-dd43-733b-936e-1ac0311df5fa',
    slug: 'green-kitchen-kirchberg',
    name: 'Green Kitchen Kirchberg',
    description:
      'Cantine healthy et végétarienne pour les pauses déjeuner du Kirchberg.',
    cityName: 'Luxembourg',
    addressLine1: '41 avenue John F. Kennedy',
    postalCode: '1855',
    latitude: 49.6305,
    longitude: 6.165,
    phone: '+35220000141',
    priceRange: 2,
    deliveryFeeCents: 349,
    minimumOrderCents: 1800,
    preparationMinutes: 15,
    cuisineTypeSlugs: ['healthy', 'vegetarienne'],
    openingHours: lunchAndDinner(
      MONDAY_TO_FRIDAY,
      ['11:00', '15:00'],
      ['17:30', '21:00'],
    ),
  },
];
