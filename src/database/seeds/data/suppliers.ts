export interface SeedIngredient {
  name: string;
  stockQuantity: number;
  products: string[];
}

export interface SeedSupplier {
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  notes?: string;
  categories: string[];
  ingredients?: SeedIngredient[];
}

export const SEED_SUPPLIERS: Record<string, SeedSupplier[]> = {
  'le-comptoir-d-oberkampf': [
    {
      name: 'Halles de Rungis Fraîcheur',
      contactName: 'Marc Lefèvre',
      email: 'commandes@rungis-fraicheur.example',
      phone: '+33199001301',
      notes: 'Livraison du mardi au samedi avant 8 h',
      categories: ['Entrées', 'Plats'],
      ingredients: [
        {
          name: 'Œufs fermiers',
          stockQuantity: 36,
          products: ['Œufs mayonnaise'],
        },
        {
          name: 'Poireaux',
          stockQuantity: 4,
          products: ['Poireaux vinaigrette'],
        },
        {
          name: 'Entrecôte maturée',
          stockQuantity: 8,
          products: ['Entrecôte maturée 300 g'],
        },
        {
          name: 'Bœuf à tartare',
          stockQuantity: 3,
          products: ['Tartare de bœuf au couteau'],
        },
        { name: 'Cabillaud', stockQuantity: 0, products: ['Dos de cabillaud'] },
      ],
    },
    {
      name: 'Pâtisserie Oberkampf',
      email: 'pro@patisserie-oberkampf.example',
      categories: ['Desserts'],
      ingredients: [
        {
          name: 'Chocolat noir',
          stockQuantity: 20,
          products: ['Mousse au chocolat'],
        },
        { name: 'Pommes', stockQuantity: 2, products: ['Tarte Tatin'] },
      ],
    },
    {
      name: 'Cave & Boissons Paris 11',
      phone: '+33199001302',
      categories: ['Boissons'],
    },
  ],
  'les-gones-gourmands': [
    {
      name: 'Charcuterie des Monts du Lyonnais',
      contactName: 'Hélène Girard',
      email: 'contact@charcuterie-lyonnais.example',
      phone: '+33199001303',
      categories: ['Entrées', 'Plats'],
    },
    {
      name: 'Fromagerie de la Croix-Rousse',
      email: 'commandes@fromagerie-croix-rousse.example',
      categories: ['Desserts'],
    },
    {
      name: 'Boissons du Rhône',
      phone: '+33199001304',
      categories: ['Boissons'],
    },
  ],
  'l-estaminet-du-vieux-lille': [
    {
      name: 'Ferme des Flandres',
      contactName: 'Julien Vandamme',
      email: 'commandes@ferme-flandres.example',
      phone: '+33199001305',
      notes: 'Viande et pommes de terre, commande la veille avant 15 h',
      categories: ['Plats du Nord'],
    },
    {
      name: 'Biscuiterie Lilloise',
      email: 'pro@biscuiterie-lilloise.example',
      categories: ['Desserts'],
    },
    {
      name: 'Brasserie du Nord Distribution',
      phone: '+33199001306',
      categories: ['Boissons'],
    },
  ],
  'aloha-chartrons': [
    {
      name: 'Marée Atlantique',
      contactName: 'Sophie Larrieu',
      email: 'commandes@maree-atlantique.example',
      phone: '+33199001307',
      notes: 'Poisson cru : livraison quotidienne sous froid',
      categories: ['Poké bowls'],
    },
    {
      name: 'Primeur des Chartrons',
      email: 'contact@primeur-chartrons.example',
      categories: ['Poké bowls', 'Desserts'],
    },
    {
      name: 'Boissons Bordelaises',
      phone: '+33199001308',
      categories: ['Boissons'],
    },
  ],
  'trattoria-graslin': [
    {
      name: 'Épicerie Italienne Graslin',
      contactName: 'Luca Moretti',
      email: 'ordini@epicerie-italienne.example',
      phone: '+33199001309',
      notes: 'Farine, tomates San Marzano, mozzarella',
      categories: ['Antipasti', 'Pizzas', 'Pâtes fraîches'],
      ingredients: [
        {
          name: 'Mozzarella',
          stockQuantity: 30,
          products: ['Margherita', 'Quattro formaggi'],
        },
        {
          name: 'Tomates San Marzano',
          stockQuantity: 4,
          products: ['Bruschetta', 'Margherita', 'Diavola'],
        },
        {
          name: 'Burrata',
          stockQuantity: 6,
          products: ['Burrata des Pouilles'],
        },
        { name: 'Spianata piccante', stockQuantity: 0, products: ['Diavola'] },
        {
          name: 'Pâtes fraîches',
          stockQuantity: 25,
          products: ['Tagliatelles carbonara', 'Linguine alle vongole'],
        },
        {
          name: 'Palourdes',
          stockQuantity: 3,
          products: ['Linguine alle vongole'],
        },
      ],
    },
    {
      name: 'Pasticceria Nantaise',
      email: 'pro@pasticceria-nantaise.example',
      categories: ['Dolci'],
      ingredients: [
        { name: 'Mascarpone', stockQuantity: 10, products: ['Tiramisu'] },
      ],
    },
    {
      name: 'Boissons de Loire',
      phone: '+33199001310',
      categories: ['Boissons'],
    },
  ],
  'sous-le-soleil-du-panier': [
    {
      name: 'Marché du Vieux-Port',
      contactName: 'Karim Benali',
      email: 'commandes@marche-vieux-port.example',
      phone: '+33199001311',
      categories: ['Mezze', 'Plats'],
    },
    {
      name: 'Douceurs d’Orient Marseille',
      email: 'contact@douceurs-orient.example',
      categories: ['Desserts'],
    },
    {
      name: 'Boissons Méditerranée',
      phone: '+33199001312',
      categories: ['Boissons'],
    },
  ],
  'smash-capitole': [
    {
      name: 'Boucherie Saint-Cyprien',
      contactName: 'Paul Durand',
      email: 'commandes@boucherie-saint-cyprien.example',
      phone: '+33199001313',
      notes: 'Bœuf haché frais livré chaque matin',
      categories: ['Smash burgers'],
      ingredients: [
        {
          name: 'Steak haché',
          stockQuantity: 50,
          products: ['Le Classic Smash', 'Le Toulousain'],
        },
        {
          name: 'Saucisse de Toulouse',
          stockQuantity: 4,
          products: ['Le Toulousain'],
        },
        {
          name: 'Poulet pané',
          stockQuantity: 0,
          products: ['Le Crispy Chicken'],
        },
      ],
    },
    {
      name: 'Primeur Victor-Hugo',
      email: 'contact@primeur-victor-hugo.example',
      categories: ['À côté', 'Desserts'],
      ingredients: [
        {
          name: 'Pommes de terre',
          stockQuantity: 40,
          products: ['Frites maison'],
        },
        { name: 'Oignons', stockQuantity: 3, products: ['Onion rings (×8)'] },
        {
          name: 'Galette de légumes',
          stockQuantity: 7,
          products: ['Le Veggie'],
        },
      ],
    },
    {
      name: 'Boissons Occitanie',
      phone: '+33199001314',
      categories: ['Boissons'],
    },
  ],
  'brasserie-flagey': [
    {
      name: 'Boucherie Ixelloise',
      contactName: 'Thomas Peeters',
      email: 'bestellingen@boucherie-ixelloise.example',
      categories: ['Plats de brasserie'],
      ingredients: [
        {
          name: 'Bœuf à carbonnade',
          stockQuantity: 2,
          products: ['Carbonnade flamande'],
        },
        { name: 'Saucisse', stockQuantity: 15, products: ['Stoemp saucisse'] },
        {
          name: 'Crevettes grises',
          stockQuantity: 0,
          products: ['Croquettes aux crevettes grises (×2)'],
        },
      ],
    },
    {
      name: 'Pommes de terre de Hesbaye',
      email: 'contact@pdt-hesbaye.example',
      notes: 'Bintje pour les frites',
      categories: ['Frites'],
      ingredients: [
        {
          name: 'Bintje',
          stockQuantity: 60,
          products: [
            'Cornet de frites belges',
            'Moules-frites marinière',
            'Stoemp saucisse',
          ],
        },
      ],
    },
    {
      name: 'Brasseries Bruxelloises',
      email: 'commandes@brasseries-bxl.example',
      categories: ['Desserts', 'Boissons'],
      ingredients: [
        {
          name: 'Pâte à gaufre',
          stockQuantity: 4,
          products: ['Gaufre de Bruxelles'],
        },
      ],
    },
  ],
  'sakura-liege': [
    {
      name: 'Poissonnerie de la Meuse',
      contactName: 'Yuki Tanaka',
      email: 'commandes@poissonnerie-meuse.example',
      notes: 'Qualité sashimi, livraison avant 10 h',
      categories: ['Sushis & makis'],
    },
    {
      name: 'Épicerie Asiatique Liège',
      email: 'pro@epicerie-asiatique.example',
      categories: ['Plats chauds', 'Desserts'],
    },
    {
      name: 'Boissons de Wallonie',
      email: 'contact@boissons-wallonie.example',
      categories: ['Boissons'],
    },
  ],
  'green-kitchen-kirchberg': [
    {
      name: 'Bio Maraîchers du Luxembourg',
      contactName: 'Anne Schmit',
      email: 'commandes@bio-maraichers.example',
      notes: 'Légumes bio de saison, panier fixe le lundi',
      categories: ['Bowls', 'Soupes & salades'],
    },
    {
      name: 'Boulangerie Kirchberg',
      email: 'pro@boulangerie-kirchberg.example',
      categories: ['Douceurs'],
    },
    {
      name: 'Jus & Boissons Lux',
      email: 'contact@jus-lux.example',
      categories: ['Boissons'],
    },
  ],
};
