export interface SeedSupplier {
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  notes?: string;
  categories: string[];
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
    },
    {
      name: 'Pâtisserie Oberkampf',
      email: 'pro@patisserie-oberkampf.example',
      categories: ['Desserts'],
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
    },
    {
      name: 'Pasticceria Nantaise',
      email: 'pro@pasticceria-nantaise.example',
      categories: ['Dolci'],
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
    },
    {
      name: 'Primeur Victor-Hugo',
      email: 'contact@primeur-victor-hugo.example',
      categories: ['À côté', 'Desserts'],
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
    },
    {
      name: 'Pommes de terre de Hesbaye',
      email: 'contact@pdt-hesbaye.example',
      notes: 'Bintje pour les frites',
      categories: ['Frites'],
    },
    {
      name: 'Brasseries Bruxelloises',
      email: 'commandes@brasseries-bxl.example',
      categories: ['Desserts', 'Boissons'],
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
