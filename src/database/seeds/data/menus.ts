import { Allergen } from '../../../products/enums/allergen.enum';

export type CategoryKey =
  | 'starters'
  | 'burgers'
  | 'mains'
  | 'bowls'
  | 'desserts'
  | 'drinks';

export interface SeedCategory {
  key: CategoryKey;
  name: string;
  description: string;
}

export interface SeedProduct {
  key: string;
  category: CategoryKey;
  name: string;
  description: string;
  /** Prix TTC de référence en centimes, avant coefficient du restaurant. */
  priceCents: number;
  allergens: Allergen[];
  isVegetarian: boolean;
}

/** Adaptation de la carte de base pour un restaurant. */
export interface RestaurantMenuVariant {
  /** Produits de la carte de base que le restaurant ne propose pas. */
  excluded: string[];
  /** Produits proposés mais actuellement en rupture. */
  unavailable: string[];
  /** Spécialités propres au restaurant (prix déjà locaux, sans coefficient). */
  specialties: SeedProduct[];
}

const { GLUTEN, EGGS, FISH, SOYBEANS, MILK, NUTS, CELERY, MUSTARD, SESAME } =
  Allergen;
const { SULPHITES, MOLLUSCS } = Allergen;

export const BASE_CATEGORIES: SeedCategory[] = [
  { key: 'starters', name: 'Entrées', description: 'Pour bien commencer' },
  {
    key: 'burgers',
    name: 'Burgers',
    description: 'Servis avec frites maison ou salade',
  },
  { key: 'mains', name: 'Plats', description: 'Nos plats cuisinés du jour' },
  {
    key: 'bowls',
    name: 'Salades & Bowls',
    description: 'Frais, complets et de saison',
  },
  { key: 'desserts', name: 'Desserts', description: 'Faits maison' },
  { key: 'drinks', name: 'Boissons', description: 'Boissons fraîches' },
];

export const BASE_PRODUCTS: SeedProduct[] = [
  {
    key: 'pumpkin-soup',
    category: 'starters',
    name: 'Velouté de potimarron',
    description: 'Crème fraîche et graines de courge torréfiées',
    priceCents: 650,
    allergens: [MILK],
    isVegetarian: true,
  },
  {
    key: 'eggs-mayo',
    category: 'starters',
    name: 'Œufs mayonnaise',
    description: 'Œufs bio, mayonnaise maison à la moutarde de Dijon',
    priceCents: 550,
    allergens: [EGGS, MUSTARD],
    isVegetarian: true,
  },
  {
    key: 'burrata',
    category: 'starters',
    name: 'Burrata crémeuse',
    description: 'Tomates anciennes, pesto au basilic et pignons',
    priceCents: 950,
    allergens: [MILK, NUTS],
    isVegetarian: true,
  },
  {
    key: 'classic-burger',
    category: 'burgers',
    name: 'Le Classique',
    description:
      'Bœuf charolais 150 g, cheddar affiné, oignons confits, sauce maison',
    priceCents: 1450,
    allergens: [GLUTEN, MILK, EGGS, MUSTARD, SESAME],
    isVegetarian: false,
  },
  {
    key: 'chicken-burger',
    category: 'burgers',
    name: 'Le Poulet croustillant',
    description: 'Filet de poulet pané, coleslaw, sauce barbecue fumée',
    priceCents: 1390,
    allergens: [GLUTEN, EGGS, MILK, SESAME],
    isVegetarian: false,
  },
  {
    key: 'veggie-burger',
    category: 'burgers',
    name: 'Le Végétarien',
    description: 'Galette de pois chiches et légumes, cheddar, avocat',
    priceCents: 1350,
    allergens: [GLUTEN, MILK, SESAME, MUSTARD],
    isVegetarian: true,
  },
  {
    key: 'rib-steak',
    category: 'mains',
    name: 'Entrecôte grillée 250 g',
    description: 'Frites maison et sauce au poivre',
    priceCents: 2250,
    allergens: [MILK],
    isVegetarian: false,
  },
  {
    key: 'salmon',
    category: 'mains',
    name: 'Pavé de saumon',
    description: 'Riz basmati, légumes de saison, beurre citronné',
    priceCents: 1890,
    allergens: [FISH, MILK],
    isVegetarian: false,
  },
  {
    key: 'mushroom-risotto',
    category: 'mains',
    name: 'Risotto aux champignons',
    description: 'Champignons de Paris et shiitakés, parmesan affiné 24 mois',
    priceCents: 1650,
    allergens: [MILK, CELERY, SULPHITES],
    isVegetarian: true,
  },
  {
    key: 'caesar-salad',
    category: 'bowls',
    name: 'Salade César',
    description: 'Poulet grillé, croûtons, copeaux de parmesan, sauce César',
    priceCents: 1350,
    allergens: [GLUTEN, EGGS, MILK, FISH, MUSTARD],
    isVegetarian: false,
  },
  {
    key: 'salmon-poke',
    category: 'bowls',
    name: 'Poke bowl saumon',
    description: 'Saumon mariné, avocat, edamame, riz vinaigré, sésame',
    priceCents: 1450,
    allergens: [FISH, SOYBEANS, SESAME],
    isVegetarian: false,
  },
  {
    key: 'buddha-bowl',
    category: 'bowls',
    name: 'Buddha bowl',
    description: 'Quinoa, patate douce rôtie, houmous, pickles d’oignon rouge',
    priceCents: 1290,
    allergens: [SESAME],
    isVegetarian: true,
  },
  {
    key: 'chocolate-mousse',
    category: 'desserts',
    name: 'Mousse au chocolat noir',
    description: 'Chocolat noir 70 %, éclats de fève de cacao',
    priceCents: 650,
    allergens: [EGGS, MILK],
    isVegetarian: true,
  },
  {
    key: 'lemon-tart',
    category: 'desserts',
    name: 'Tarte au citron meringuée',
    description: 'Pâte sablée, crémeux citron, meringue italienne',
    priceCents: 700,
    allergens: [GLUTEN, EGGS, MILK],
    isVegetarian: true,
  },
  {
    key: 'fruit-salad',
    category: 'desserts',
    name: 'Salade de fruits frais',
    description: 'Fruits de saison, sirop léger à la menthe',
    priceCents: 590,
    allergens: [],
    isVegetarian: true,
  },
  {
    key: 'still-water',
    category: 'drinks',
    name: 'Eau minérale plate 50 cl',
    description: 'Bouteille',
    priceCents: 300,
    allergens: [],
    isVegetarian: true,
  },
  {
    key: 'sparkling-water',
    category: 'drinks',
    name: 'Eau pétillante 50 cl',
    description: 'Bouteille',
    priceCents: 320,
    allergens: [],
    isVegetarian: true,
  },
  {
    key: 'cola',
    category: 'drinks',
    name: 'Cola 33 cl',
    description: 'Canette',
    priceCents: 350,
    allergens: [],
    isVegetarian: true,
  },
  {
    key: 'lemonade',
    category: 'drinks',
    name: 'Limonade artisanale 33 cl',
    description: 'Citron et sucre de canne',
    priceCents: 420,
    allergens: [],
    isVegetarian: true,
  },
  {
    key: 'orange-juice',
    category: 'drinks',
    name: 'Jus d’orange pressé 25 cl',
    description: 'Pressé minute',
    priceCents: 480,
    allergens: [],
    isVegetarian: true,
  },
];

/** Adaptations par restaurant, indexées par id de restaurant. */
export const MENU_VARIANTS: Record<string, RestaurantMenuVariant> = {
  // Paris Oberkampf
  '9c1cc792-cc7a-463d-b148-4cda6feecc8a': {
    excluded: ['eggs-mayo'],
    unavailable: ['burrata'],
    specialties: [
      {
        key: 'beef-tartare',
        category: 'mains',
        name: 'Tartare de bœuf au couteau',
        description: 'Préparé minute, frites maison et salade verte',
        priceCents: 1990,
        allergens: [EGGS, MUSTARD],
        isVegetarian: false,
      },
    ],
  },
  // Paris Convention
  '4d7b0a5f-ddbb-408e-b72e-f108400c5761': {
    excluded: ['salmon-poke'],
    unavailable: [],
    specialties: [
      {
        key: 'croque-monsieur',
        category: 'mains',
        name: 'Croque-monsieur à la truffe',
        description: 'Pain de campagne, jambon blanc, comté, crème truffée',
        priceCents: 1550,
        allergens: [GLUTEN, MILK],
        isVegetarian: false,
      },
    ],
  },
  // Lyon Part-Dieu
  'a28181ec-7c55-4380-a953-aa1a50e1b4f6': {
    excluded: ['caesar-salad'],
    unavailable: ['lemonade'],
    specialties: [
      {
        key: 'lyonnaise-salad',
        category: 'starters',
        name: 'Salade lyonnaise',
        description: 'Frisée, lardons, croûtons, œuf poché',
        priceCents: 990,
        allergens: [GLUTEN, EGGS, MUSTARD],
        isVegetarian: false,
      },
      {
        key: 'pike-quenelle',
        category: 'mains',
        name: 'Quenelle de brochet sauce Nantua',
        description: 'Gratinée au four, riz pilaf',
        priceCents: 1790,
        allergens: [GLUTEN, EGGS, MILK, FISH],
        isVegetarian: false,
      },
    ],
  },
  // Lille Vieux-Lille
  '5f494051-f45b-48a6-8325-b2d62d205817': {
    excluded: ['salmon-poke', 'burrata'],
    unavailable: [],
    specialties: [
      {
        key: 'maroilles-welsh',
        category: 'mains',
        name: 'Welsh au maroilles',
        description: 'Pain de campagne, jambon, maroilles fondu, frites',
        priceCents: 1690,
        allergens: [GLUTEN, MILK, MUSTARD],
        isVegetarian: false,
      },
    ],
  },
  // Bordeaux Chartrons
  '247e8ea4-d485-4c84-b6df-e0c16761a14f': {
    excluded: ['fruit-salad'],
    unavailable: ['salmon'],
    specialties: [
      {
        key: 'canneles',
        category: 'desserts',
        name: 'Cannelés bordelais (×3)',
        description: 'Rhum et vanille, croûte caramélisée',
        priceCents: 600,
        allergens: [GLUTEN, EGGS, MILK],
        isVegetarian: true,
      },
    ],
  },
  // Nantes Graslin
  '05364270-bfe6-4b06-a9ca-9bb1890d24f4': {
    excluded: ['rib-steak'],
    unavailable: [],
    specialties: [
      {
        key: 'nantes-cake',
        category: 'desserts',
        name: 'Gâteau nantais',
        description: 'Amande et rhum, glaçage au sucre',
        priceCents: 590,
        allergens: [GLUTEN, EGGS, MILK, NUTS],
        isVegetarian: true,
      },
    ],
  },
  // Marseille Vieux-Port
  '322be3e5-e14a-4290-97e7-ca8f202c0628': {
    excluded: ['pumpkin-soup'],
    unavailable: [],
    specialties: [
      {
        key: 'panisses',
        category: 'starters',
        name: 'Panisses',
        description: 'Frites de farine de pois chiche, aïoli',
        priceCents: 650,
        allergens: [EGGS],
        isVegetarian: true,
      },
      {
        key: 'mussels',
        category: 'mains',
        name: 'Moules à la provençale',
        description: 'Tomate, ail, persil, frites maison',
        priceCents: 1690,
        allergens: [MOLLUSCS, CELERY, SULPHITES],
        isVegetarian: false,
      },
    ],
  },
  // Bruxelles Ixelles
  'cf9cfca5-2ee3-4338-b3c2-8f5c027a8c9a': {
    excluded: ['eggs-mayo', 'mushroom-risotto'],
    unavailable: ['orange-juice'],
    specialties: [
      {
        key: 'carbonnade',
        category: 'mains',
        name: 'Carbonnade flamande',
        description: 'Bœuf mijoté à la bière brune, frites belges',
        priceCents: 1850,
        allergens: [GLUTEN, MUSTARD, SULPHITES],
        isVegetarian: false,
      },
      {
        key: 'brussels-waffle',
        category: 'desserts',
        name: 'Gaufre de Bruxelles',
        description: 'Sucre glace et chantilly maison',
        priceCents: 650,
        allergens: [GLUTEN, EGGS, MILK],
        isVegetarian: true,
      },
    ],
  },
  // Liège Carré
  '888029f7-c364-4017-9ab5-2b77f6b24690': {
    excluded: ['salmon', 'burrata'],
    unavailable: [],
    specialties: [
      {
        key: 'liege-meatballs',
        category: 'mains',
        name: 'Boulets à la liégeoise',
        description: 'Sauce lapin au sirop de Liège, frites belges',
        priceCents: 1650,
        allergens: [GLUTEN, EGGS, CELERY],
        isVegetarian: false,
      },
      {
        key: 'liege-waffle',
        category: 'desserts',
        name: 'Gaufre de Liège',
        description: 'Pâte briochée et sucre perlé',
        priceCents: 450,
        allergens: [GLUTEN, EGGS, MILK],
        isVegetarian: true,
      },
    ],
  },
  // Luxembourg Kirchberg
  '0e384e37-f893-42f1-a8c4-da9d7fef450e': {
    excluded: ['chicken-burger'],
    unavailable: ['buddha-bowl'],
    specialties: [
      {
        key: 'gromperekichelcher',
        category: 'starters',
        name: 'Gromperekichelcher',
        description: 'Galettes de pommes de terre, compote de pommes',
        priceCents: 850,
        allergens: [GLUTEN, EGGS],
        isVegetarian: true,
      },
      {
        key: 'judd-mat-gaardebounen',
        category: 'mains',
        name: 'Judd mat Gaardebounen',
        description: 'Collier de porc fumé, fèves des marais, pommes de terre',
        priceCents: 2290,
        allergens: [CELERY],
        isVegetarian: false,
      },
    ],
  },
};
