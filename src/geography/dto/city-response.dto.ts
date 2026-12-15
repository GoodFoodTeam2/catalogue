import { City } from '../entities/city.entity';

export class CityCountryResponseDto {
  isoCode: string;
  name: string;
  currencyCode: string;
}

export class CityResponseDto {
  id: string;
  name: string;
  timezone: string;
  country: CityCountryResponseDto;

  static fromEntity(city: City): CityResponseDto {
    return {
      id: city.id,
      name: city.name,
      timezone: city.timezone,
      country: {
        isoCode: city.country.isoCode,
        name: city.country.name,
        currencyCode: city.country.currencyCode,
      },
    };
  }
}
