import { MenuCategory } from '../entities/menu-category.entity';

export class CategoryResponseDto {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;

  static fromEntity(category: MenuCategory): CategoryResponseDto {
    return {
      id: category.id,
      name: category.name,
      description: category.description,
      isActive: category.isActive,
    };
  }
}
