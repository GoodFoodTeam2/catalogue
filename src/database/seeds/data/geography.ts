export interface SeedCountry {
  isoCode: string;
  name: string;
  currencyCode: string;
}

export interface SeedCity {
  countryIsoCode: string;
  name: string;
  timezone: string;
}

export const SEED_COUNTRIES: SeedCountry[] = [
  { isoCode: 'FR', name: 'France', currencyCode: 'EUR' },
  { isoCode: 'BE', name: 'Belgique', currencyCode: 'EUR' },
  { isoCode: 'LU', name: 'Luxembourg', currencyCode: 'EUR' },
];

export const SEED_CITIES: SeedCity[] = [
  { countryIsoCode: 'FR', name: 'Paris', timezone: 'Europe/Paris' },
  { countryIsoCode: 'FR', name: 'Lyon', timezone: 'Europe/Paris' },
  { countryIsoCode: 'FR', name: 'Lille', timezone: 'Europe/Paris' },
  { countryIsoCode: 'FR', name: 'Bordeaux', timezone: 'Europe/Paris' },
  { countryIsoCode: 'FR', name: 'Nantes', timezone: 'Europe/Paris' },
  { countryIsoCode: 'FR', name: 'Marseille', timezone: 'Europe/Paris' },
  { countryIsoCode: 'FR', name: 'Toulouse', timezone: 'Europe/Paris' },
  { countryIsoCode: 'BE', name: 'Bruxelles', timezone: 'Europe/Brussels' },
  { countryIsoCode: 'BE', name: 'Liège', timezone: 'Europe/Brussels' },
  { countryIsoCode: 'LU', name: 'Luxembourg', timezone: 'Europe/Luxembourg' },
];
