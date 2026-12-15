import { CuisineType } from '../entities/cuisine-type.entity';

export class CuisineTypeListItemResponseDto {
  id: string;
  slug: string;
  name: string;

  static fromEntity(cuisineType: CuisineType): CuisineTypeListItemResponseDto {
    return {
      id: cuisineType.id,
      slug: cuisineType.slug,
      name: cuisineType.name,
    };
  }
}
