import { AllergenCode } from '../../../allergens/allergen-code.enum';

export interface SeedChoice {
  label: string;
  priceDeltaCents?: number;
  isAvailable?: boolean;
}

export interface SeedOption {
  label: string;
  description?: string;
  minSelections: number;
  maxSelections: number;
  choices: SeedChoice[];
}

export interface SeedProduct {
  name: string;
  description: string;
  priceCents: number;
  allergens: AllergenCode[];
  isVegetarian?: boolean;
  /** Faux = en rupture. */
  isAvailable?: boolean;
  options?: SeedOption[];
}

export interface SeedMenuCategory {
  name: string;
  description?: string;
  products: SeedProduct[];
}

const {
  GLUTEN,
  CRUSTACEANS,
  EGGS,
  FISH,
  PEANUTS,
  SOYBEANS,
  MILK,
  NUTS,
  CELERY,
  MUSTARD,
  SESAME,
  SULPHITES,
  MOLLUSCS,
} = AllergenCode;

// --- Groupes d'options réutilisés ------------------------------------------

const COOKING: SeedOption = {
  label: 'Cuisson',
  description: 'Choisissez la cuisson de votre viande',
  minSelections: 1,
  maxSelections: 1,
  choices: [
    { label: 'Saignant' },
    { label: 'À point' },
    { label: 'Bien cuit' },
  ],
};

const BURGER_SIDE: SeedOption = {
  label: 'Accompagnement',
  minSelections: 1,
  maxSelections: 1,
  choices: [
    { label: 'Frites maison' },
    { label: 'Salade verte' },
    { label: 'Frites de patate douce', priceDeltaCents: 150 },
  ],
};

const BURGER_EXTRAS: SeedOption = {
  label: 'Suppléments',
  description: 'Jusqu’à 3 suppléments',
  minSelections: 0,
  maxSelections: 3,
  choices: [
    { label: 'Bacon', priceDeltaCents: 150 },
    { label: 'Cheddar', priceDeltaCents: 100 },
    { label: 'Œuf au plat', priceDeltaCents: 100 },
    { label: 'Jalapeños', priceDeltaCents: 80 },
  ],
};

const FRIES_SAUCES: SeedOption = {
  label: 'Sauce',
  minSelections: 0,
  maxSelections: 2,
  choices: [
    { label: 'Mayonnaise' },
    { label: 'Andalouse', priceDeltaCents: 50 },
    { label: 'Samouraï', priceDeltaCents: 50 },
    { label: 'Américaine', priceDeltaCents: 50 },
  ],
};

const PIZZA_SIZE: SeedOption = {
  label: 'Taille',
  minSelections: 1,
  maxSelections: 1,
  choices: [
    { label: 'Normale (29 cm)' },
    { label: 'Grande (36 cm)', priceDeltaCents: 400 },
  ],
};

const POKE_BASE: SeedOption = {
  label: 'Base',
  minSelections: 1,
  maxSelections: 1,
  choices: [
    { label: 'Riz vinaigré' },
    { label: 'Quinoa', priceDeltaCents: 50 },
    { label: 'Mesclun' },
  ],
};

const POKE_SAUCE: SeedOption = {
  label: 'Sauce',
  description: '1 ou 2 sauces au choix',
  minSelections: 1,
  maxSelections: 2,
  choices: [
    { label: 'Soja sucrée' },
    { label: 'Mayo spicy' },
    { label: 'Sésame-ponzu' },
  ],
};

const POKE_TOPPINGS: SeedOption = {
  label: 'Toppings supplémentaires',
  description: 'Jusqu’à 3 toppings en plus',
  minSelections: 0,
  maxSelections: 3,
  choices: [
    { label: 'Avocat', priceDeltaCents: 150 },
    { label: 'Mangue', priceDeltaCents: 100 },
    { label: 'Edamame', priceDeltaCents: 80 },
    { label: 'Œuf mariné', priceDeltaCents: 100, isAvailable: false },
  ],
};

const RAMEN_SPICE: SeedOption = {
  label: 'Niveau d’épices',
  minSelections: 1,
  maxSelections: 1,
  choices: [{ label: 'Doux' }, { label: 'Relevé' }, { label: 'Très épicé' }],
};

const SOFT_DRINK_SIZE: SeedOption = {
  label: 'Format',
  minSelections: 1,
  maxSelections: 1,
  choices: [{ label: '33 cl' }, { label: '50 cl', priceDeltaCents: 100 }],
};

/** Boissons proposées par la plupart des restaurants. */
function drinks(extra: SeedProduct[] = []): SeedMenuCategory {
  return {
    name: 'Boissons',
    products: [
      {
        name: 'Eau minérale plate',
        description: 'Bouteille 50 cl',
        priceCents: 300,
        allergens: [],
        isVegetarian: true,
      },
      {
        name: 'Eau pétillante',
        description: 'Bouteille 50 cl',
        priceCents: 320,
        allergens: [],
        isVegetarian: true,
      },
      {
        name: 'Cola',
        description: 'Bien frais',
        priceCents: 350,
        allergens: [],
        isVegetarian: true,
        options: [SOFT_DRINK_SIZE],
      },
      ...extra,
    ],
  };
}

// --- Cartes par restaurant (clé : slug du restaurant) -----------------------

export const SEED_MENUS: Record<string, SeedMenuCategory[]> = {
  'le-comptoir-d-oberkampf': [
    {
      name: 'Entrées',
      products: [
        {
          name: 'Œufs mayonnaise',
          description: 'Œufs bio, mayonnaise maison à la moutarde de Dijon',
          priceCents: 650,
          allergens: [EGGS, MUSTARD],
          isVegetarian: true,
        },
        {
          name: 'Poireaux vinaigrette',
          description: 'Noisettes torréfiées, vinaigrette à l’échalote',
          priceCents: 750,
          allergens: [NUTS, MUSTARD],
          isVegetarian: true,
        },
      ],
    },
    {
      name: 'Plats',
      products: [
        {
          name: 'Entrecôte maturée 300 g',
          description: 'Frites maison, sauce au poivre',
          priceCents: 2690,
          allergens: [MILK],
          options: [COOKING],
        },
        {
          name: 'Tartare de bœuf au couteau',
          description: 'Préparé minute, frites et salade',
          priceCents: 2190,
          allergens: [EGGS, MUSTARD],
        },
        {
          name: 'Dos de cabillaud',
          description: 'Écrasé de pommes de terre, beurre blanc',
          priceCents: 2390,
          allergens: [FISH, MILK],
          isAvailable: false,
        },
      ],
    },
    {
      name: 'Desserts',
      products: [
        {
          name: 'Mousse au chocolat',
          description: 'Chocolat noir 70 %',
          priceCents: 750,
          allergens: [EGGS, MILK],
          isVegetarian: true,
        },
        {
          name: 'Tarte Tatin',
          description: 'Crème crue de Normandie',
          priceCents: 850,
          allergens: [GLUTEN, MILK],
          isVegetarian: true,
        },
      ],
    },
    drinks([
      {
        name: 'Limonade artisanale',
        description: 'Citron et sucre de canne, 33 cl',
        priceCents: 450,
        allergens: [],
        isVegetarian: true,
      },
    ]),
  ],

  'les-gones-gourmands': [
    {
      name: 'Entrées',
      products: [
        {
          name: 'Salade lyonnaise',
          description: 'Frisée, lardons, croûtons, œuf poché',
          priceCents: 990,
          allergens: [GLUTEN, EGGS, MUSTARD],
        },
        {
          name: 'Cervelle de canut',
          description: 'Fromage blanc aux herbes, pain grillé',
          priceCents: 750,
          allergens: [GLUTEN, MILK],
          isVegetarian: true,
        },
      ],
    },
    {
      name: 'Plats',
      products: [
        {
          name: 'Quenelle de brochet sauce Nantua',
          description: 'Gratinée au four, riz pilaf',
          priceCents: 1890,
          allergens: [GLUTEN, EGGS, MILK, FISH, CRUSTACEANS],
        },
        {
          name: 'Tablier de sapeur',
          description: 'Sauce gribiche, pommes vapeur',
          priceCents: 1790,
          allergens: [GLUTEN, EGGS, MUSTARD],
        },
        {
          name: 'Saucisson brioché',
          description: 'Saucisson pistaché, sauce au vin rouge',
          priceCents: 1690,
          allergens: [GLUTEN, EGGS, MILK, NUTS, SULPHITES],
        },
      ],
    },
    {
      name: 'Desserts',
      products: [
        {
          name: 'Tarte aux pralines roses',
          description: 'La spécialité lyonnaise',
          priceCents: 700,
          allergens: [GLUTEN, MILK, EGGS, NUTS],
          isVegetarian: true,
        },
        {
          name: 'Bugnes',
          description: 'Beignets sucrés (×6)',
          priceCents: 550,
          allergens: [GLUTEN, EGGS, MILK],
          isVegetarian: true,
        },
      ],
    },
    drinks(),
  ],

  'l-estaminet-du-vieux-lille': [
    {
      name: 'Plats du Nord',
      products: [
        {
          name: 'Welsh au maroilles',
          description: 'Pain de campagne, jambon, maroilles fondu, frites',
          priceCents: 1690,
          allergens: [GLUTEN, MILK, MUSTARD],
        },
        {
          name: 'Carbonade flamande',
          description: 'Bœuf mijoté à la bière et au pain d’épices, frites',
          priceCents: 1790,
          allergens: [GLUTEN, MUSTARD, SULPHITES],
        },
        {
          name: 'Potjevleesch',
          description: 'Terrine de viandes blanches en gelée, frites',
          priceCents: 1650,
          allergens: [CELERY, SULPHITES],
        },
        {
          name: 'Tarte au maroilles',
          description: 'Salade verte',
          priceCents: 1350,
          allergens: [GLUTEN, MILK, EGGS],
          isVegetarian: true,
        },
      ],
    },
    {
      name: 'Desserts',
      products: [
        {
          name: 'Gaufre fourrée à la vergeoise',
          description: 'Recette lilloise',
          priceCents: 550,
          allergens: [GLUTEN, EGGS, MILK],
          isVegetarian: true,
        },
        {
          name: 'Crème brûlée à la chicorée',
          description: 'Chicorée de Leroux',
          priceCents: 650,
          allergens: [EGGS, MILK],
          isVegetarian: true,
        },
      ],
    },
    drinks(),
  ],

  'aloha-chartrons': [
    {
      name: 'Poké bowls',
      description: 'Compose ta base, ta sauce et tes toppings',
      products: [
        {
          name: 'Poké saumon',
          description: 'Saumon mariné, avocat, edamame, chou rouge, sésame',
          priceCents: 1350,
          allergens: [FISH, SOYBEANS, SESAME],
          options: [POKE_BASE, POKE_SAUCE, POKE_TOPPINGS],
        },
        {
          name: 'Poké thon',
          description: 'Thon albacore, mangue, concombre, oignons frits',
          priceCents: 1450,
          allergens: [FISH, SOYBEANS, SESAME, GLUTEN],
          options: [POKE_BASE, POKE_SAUCE, POKE_TOPPINGS],
        },
        {
          name: 'Poké poulet teriyaki',
          description: 'Poulet grillé, sauce teriyaki, carottes, maïs',
          priceCents: 1290,
          allergens: [SOYBEANS, SESAME, GLUTEN],
          options: [POKE_BASE, POKE_SAUCE, POKE_TOPPINGS],
        },
        {
          name: 'Poké tofu',
          description: 'Tofu mariné, avocat, radis, algues wakamé',
          priceCents: 1190,
          allergens: [SOYBEANS, SESAME],
          isVegetarian: true,
          options: [POKE_BASE, POKE_SAUCE, POKE_TOPPINGS],
        },
      ],
    },
    {
      name: 'Desserts',
      products: [
        {
          name: 'Mochi glacé (×2)',
          description: 'Mangue et thé matcha',
          priceCents: 450,
          allergens: [MILK],
          isVegetarian: true,
        },
      ],
    },
    drinks([
      {
        name: 'Thé glacé maison',
        description: 'Thé vert, citron vert et menthe',
        priceCents: 400,
        allergens: [],
        isVegetarian: true,
      },
    ]),
  ],

  'trattoria-graslin': [
    {
      name: 'Antipasti',
      products: [
        {
          name: 'Burrata des Pouilles',
          description: 'Tomates anciennes, pesto au basilic',
          priceCents: 1050,
          allergens: [MILK, NUTS],
          isVegetarian: true,
        },
        {
          name: 'Bruschetta',
          description: 'Tomates, ail, basilic, huile d’olive (×3)',
          priceCents: 750,
          allergens: [GLUTEN],
          isVegetarian: true,
        },
      ],
    },
    {
      name: 'Pizzas',
      products: [
        {
          name: 'Margherita',
          description: 'Tomate San Marzano, fior di latte, basilic',
          priceCents: 1100,
          allergens: [GLUTEN, MILK],
          isVegetarian: true,
          options: [PIZZA_SIZE],
        },
        {
          name: 'Diavola',
          description: 'Tomate, mozzarella, salami piquant',
          priceCents: 1350,
          allergens: [GLUTEN, MILK],
          options: [PIZZA_SIZE],
        },
        {
          name: 'Quattro formaggi',
          description: 'Mozzarella, gorgonzola, parmesan, taleggio',
          priceCents: 1450,
          allergens: [GLUTEN, MILK],
          isVegetarian: true,
          options: [PIZZA_SIZE],
        },
      ],
    },
    {
      name: 'Pâtes fraîches',
      products: [
        {
          name: 'Tagliatelles carbonara',
          description: 'Guanciale, pecorino, jaune d’œuf',
          priceCents: 1490,
          allergens: [GLUTEN, EGGS, MILK],
        },
        {
          name: 'Linguine alle vongole',
          description: 'Palourdes, ail, persil, vin blanc',
          priceCents: 1790,
          allergens: [GLUTEN, MOLLUSCS, SULPHITES],
          isAvailable: false,
        },
      ],
    },
    {
      name: 'Dolci',
      products: [
        {
          name: 'Tiramisu',
          description: 'Mascarpone, café, cacao',
          priceCents: 750,
          allergens: [GLUTEN, EGGS, MILK],
          isVegetarian: true,
        },
      ],
    },
    drinks(),
  ],

  'sous-le-soleil-du-panier': [
    {
      name: 'Mezze',
      products: [
        {
          name: 'Panisses',
          description: 'Frites de farine de pois chiche, aïoli',
          priceCents: 650,
          allergens: [EGGS],
          isVegetarian: true,
        },
        {
          name: 'Houmous et pain pita',
          description: 'Huile d’olive, paprika fumé',
          priceCents: 700,
          allergens: [GLUTEN, SESAME],
          isVegetarian: true,
        },
        {
          name: 'Tapenade et anchoïade',
          description: 'Croûtons à l’ail',
          priceCents: 750,
          allergens: [GLUTEN, FISH],
        },
      ],
    },
    {
      name: 'Plats',
      products: [
        {
          name: 'Dorade grillée',
          description: 'Légumes du soleil rôtis, sauce vierge',
          priceCents: 2290,
          allergens: [FISH],
        },
        {
          name: 'Brochettes d’agneau',
          description: 'Semoule aux raisins, sauce yaourt',
          priceCents: 1990,
          allergens: [GLUTEN, MILK],
        },
        {
          name: 'Moules à la provençale',
          description: 'Tomate, ail, persil, frites maison',
          priceCents: 1690,
          allergens: [MOLLUSCS, CELERY, SULPHITES],
        },
      ],
    },
    {
      name: 'Desserts',
      products: [
        {
          name: 'Navettes de Marseille (×4)',
          description: 'Biscuits à la fleur d’oranger',
          priceCents: 500,
          allergens: [GLUTEN, EGGS, MILK],
          isVegetarian: true,
        },
      ],
    },
    drinks(),
  ],

  'smash-capitole': [
    {
      name: 'Smash burgers',
      description: 'Pain brioché, bœuf français smashé à la plancha',
      products: [
        {
          name: 'Le Classic Smash',
          description: 'Double steak, cheddar, oignons, pickles, sauce smash',
          priceCents: 1190,
          allergens: [GLUTEN, MILK, EGGS, MUSTARD, SESAME],
          options: [BURGER_SIDE, BURGER_EXTRAS],
        },
        {
          name: 'Le Toulousain',
          description: 'Steak, saucisse de Toulouse, tomme, oignons confits',
          priceCents: 1390,
          allergens: [GLUTEN, MILK, EGGS, MUSTARD, SESAME],
          options: [BURGER_SIDE, BURGER_EXTRAS],
        },
        {
          name: 'Le Crispy Chicken',
          description: 'Poulet pané, coleslaw, sauce barbecue',
          priceCents: 1150,
          allergens: [GLUTEN, EGGS, MILK, SESAME],
          options: [BURGER_SIDE, BURGER_EXTRAS],
        },
        {
          name: 'Le Veggie',
          description: 'Galette pois chiches et légumes, cheddar, avocat',
          priceCents: 1150,
          allergens: [GLUTEN, MILK, SESAME, MUSTARD],
          isVegetarian: true,
          options: [BURGER_SIDE, BURGER_EXTRAS],
        },
      ],
    },
    {
      name: 'À côté',
      products: [
        {
          name: 'Frites maison',
          description: 'Pommes de terre françaises, double cuisson',
          priceCents: 350,
          allergens: [],
          isVegetarian: true,
          options: [FRIES_SAUCES],
        },
        {
          name: 'Onion rings (×8)',
          description: 'Sauce barbecue',
          priceCents: 450,
          allergens: [GLUTEN, MILK],
          isVegetarian: true,
        },
      ],
    },
    {
      name: 'Desserts',
      products: [
        {
          name: 'Milkshake vanille',
          description: 'Glace vanille de Madagascar, chantilly',
          priceCents: 550,
          allergens: [MILK],
          isVegetarian: true,
        },
        {
          name: 'Cookie au beurre de cacahuète',
          description: 'Servi tiède',
          priceCents: 350,
          allergens: [GLUTEN, EGGS, MILK, PEANUTS],
          isVegetarian: true,
        },
      ],
    },
    drinks(),
  ],

  'brasserie-flagey': [
    {
      name: 'Plats de brasserie',
      products: [
        {
          name: 'Moules-frites marinière',
          description: 'Moules de Zélande, céleri, vin blanc, frites belges',
          priceCents: 2350,
          allergens: [MOLLUSCS, CELERY, SULPHITES, MILK],
        },
        {
          name: 'Carbonnade flamande',
          description: 'Bœuf mijoté à la bière brune, frites belges',
          priceCents: 1950,
          allergens: [GLUTEN, MUSTARD, SULPHITES],
        },
        {
          name: 'Stoemp saucisse',
          description: 'Purée de pommes de terre aux légumes, saucisse grillée',
          priceCents: 1650,
          allergens: [MILK, CELERY, MUSTARD],
        },
        {
          name: 'Croquettes aux crevettes grises (×2)',
          description: 'Persil frit, citron',
          priceCents: 1550,
          allergens: [GLUTEN, CRUSTACEANS, MILK, EGGS],
        },
      ],
    },
    {
      name: 'Frites',
      products: [
        {
          name: 'Cornet de frites belges',
          description: 'Cuites deux fois au blanc de bœuf',
          priceCents: 450,
          allergens: [],
          options: [FRIES_SAUCES],
        },
      ],
    },
    {
      name: 'Desserts',
      products: [
        {
          name: 'Gaufre de Bruxelles',
          description: 'Sucre glace et chantilly maison',
          priceCents: 750,
          allergens: [GLUTEN, EGGS, MILK],
          isVegetarian: true,
        },
        {
          name: 'Dame blanche',
          description: 'Glace vanille, chocolat chaud belge',
          priceCents: 850,
          allergens: [MILK, EGGS],
          isVegetarian: true,
        },
      ],
    },
    drinks(),
  ],

  'sakura-liege': [
    {
      name: 'Sushis & makis',
      products: [
        {
          name: 'Assortiment Sakura (18 pièces)',
          description: '6 sushis, 6 makis, 6 california',
          priceCents: 2290,
          allergens: [FISH, SOYBEANS, SESAME, CRUSTACEANS],
        },
        {
          name: 'California saumon avocat (×8)',
          description: 'Riz, saumon, avocat, sésame',
          priceCents: 950,
          allergens: [FISH, SOYBEANS, SESAME],
        },
        {
          name: 'Maki concombre (×6)',
          description: 'Riz, concombre, nori',
          priceCents: 550,
          allergens: [SOYBEANS],
          isVegetarian: true,
        },
        {
          name: 'Sashimi thon (×8)',
          description: 'Thon rouge, gingembre, wasabi',
          priceCents: 1690,
          allergens: [FISH, SOYBEANS],
          isAvailable: false,
        },
      ],
    },
    {
      name: 'Plats chauds',
      products: [
        {
          name: 'Ramen tonkotsu',
          description:
            'Bouillon de porc, chashu, œuf mariné, nouilles fraîches',
          priceCents: 1590,
          allergens: [GLUTEN, EGGS, SOYBEANS, SESAME],
          options: [RAMEN_SPICE],
        },
        {
          name: 'Gyozas au poulet (×6)',
          description: 'Sauce ponzu',
          priceCents: 750,
          allergens: [GLUTEN, SOYBEANS, SESAME],
        },
      ],
    },
    {
      name: 'Desserts',
      products: [
        {
          name: 'Dorayaki',
          description: 'Pancakes fourrés à la pâte de haricot rouge',
          priceCents: 550,
          allergens: [GLUTEN, EGGS, MILK],
          isVegetarian: true,
        },
      ],
    },
    drinks([
      {
        name: 'Thé vert sencha',
        description: 'Chaud, théière individuelle',
        priceCents: 350,
        allergens: [],
        isVegetarian: true,
      },
    ]),
  ],

  'green-kitchen-kirchberg': [
    {
      name: 'Bowls',
      products: [
        {
          name: 'Buddha bowl',
          description: 'Quinoa, patate douce rôtie, houmous, pickles d’oignon',
          priceCents: 1450,
          allergens: [SESAME],
          isVegetarian: true,
        },
        {
          name: 'Bowl falafels',
          description: 'Falafels, taboulé de chou-fleur, sauce tahini',
          priceCents: 1490,
          allergens: [SESAME, GLUTEN],
          isVegetarian: true,
        },
        {
          name: 'Bowl tofu grillé',
          description: 'Tofu fumé, riz complet, brocolis, sauce cacahuète',
          priceCents: 1490,
          allergens: [SOYBEANS, PEANUTS],
          isVegetarian: true,
        },
      ],
    },
    {
      name: 'Soupes & salades',
      products: [
        {
          name: 'Soupe du jour',
          description: 'Légumes de saison, pain au levain',
          priceCents: 850,
          allergens: [GLUTEN, CELERY],
          isVegetarian: true,
        },
        {
          name: 'Salade de lentilles',
          description: 'Lentilles beluga, feta, herbes fraîches',
          priceCents: 1250,
          allergens: [MILK, MUSTARD],
          isVegetarian: true,
        },
      ],
    },
    {
      name: 'Douceurs',
      products: [
        {
          name: 'Granola maison',
          description: 'Yaourt grec, fruits rouges, miel',
          priceCents: 650,
          allergens: [GLUTEN, MILK, NUTS],
          isVegetarian: true,
        },
        {
          name: 'Banana bread',
          description: 'Sans sucre ajouté',
          priceCents: 450,
          allergens: [GLUTEN, EGGS, NUTS],
          isVegetarian: true,
        },
      ],
    },
    drinks([
      {
        name: 'Smoothie vert',
        description: 'Épinard, pomme, gingembre, citron, 33 cl',
        priceCents: 650,
        allergens: [],
        isVegetarian: true,
      },
    ]),
  ],
};
