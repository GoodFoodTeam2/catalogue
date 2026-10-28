/**
 * Restaurants de développement.
 *
 * Les restaurants sont gérés par un autre service : le Catalogue ne stocke que leur `id`.
 * Ces identifiants sont fixes pour que les autres équipes puissent créer les mêmes
 * restaurants dans leurs propres jeux de données. Le libellé et la ville ne servent
 * qu'à construire une carte plausible et ne sont pas enregistrés en base.
 */
export interface SeedRestaurant {
  id: string;
  label: string;
  city: string;
  country: 'FR' | 'BE' | 'LU';
  /** Coefficient appliqué aux prix de la carte de base (coût de la vie local). */
  priceFactor: number;
}

export const SEED_RESTAURANTS: SeedRestaurant[] = [
  {
    id: '9c1cc792-cc7a-463d-b148-4cda6feecc8a',
    label: 'GoodFood Paris Oberkampf',
    city: 'Paris',
    country: 'FR',
    priceFactor: 1.1,
  },
  {
    id: '4d7b0a5f-ddbb-408e-b72e-f108400c5761',
    label: 'GoodFood Paris Convention',
    city: 'Paris',
    country: 'FR',
    priceFactor: 1.1,
  },
  {
    id: 'a28181ec-7c55-4380-a953-aa1a50e1b4f6',
    label: 'GoodFood Lyon Part-Dieu',
    city: 'Lyon',
    country: 'FR',
    priceFactor: 1,
  },
  {
    id: '5f494051-f45b-48a6-8325-b2d62d205817',
    label: 'GoodFood Lille Vieux-Lille',
    city: 'Lille',
    country: 'FR',
    priceFactor: 1,
  },
  {
    id: '247e8ea4-d485-4c84-b6df-e0c16761a14f',
    label: 'GoodFood Bordeaux Chartrons',
    city: 'Bordeaux',
    country: 'FR',
    priceFactor: 1,
  },
  {
    id: '05364270-bfe6-4b06-a9ca-9bb1890d24f4',
    label: 'GoodFood Nantes Graslin',
    city: 'Nantes',
    country: 'FR',
    priceFactor: 0.95,
  },
  {
    id: '322be3e5-e14a-4290-97e7-ca8f202c0628',
    label: 'GoodFood Marseille Vieux-Port',
    city: 'Marseille',
    country: 'FR',
    priceFactor: 1,
  },
  {
    id: 'cf9cfca5-2ee3-4338-b3c2-8f5c027a8c9a',
    label: 'GoodFood Bruxelles Ixelles',
    city: 'Bruxelles',
    country: 'BE',
    priceFactor: 1.05,
  },
  {
    id: '888029f7-c364-4017-9ab5-2b77f6b24690',
    label: 'GoodFood Liège Carré',
    city: 'Liège',
    country: 'BE',
    priceFactor: 1,
  },
  {
    id: '0e384e37-f893-42f1-a8c4-da9d7fef450e',
    label: 'GoodFood Luxembourg Kirchberg',
    city: 'Luxembourg',
    country: 'LU',
    priceFactor: 1.15,
  },
];
