import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isUniqueViolation } from '../common/sql/postgres-errors';
import { Product } from '../products/entities/product.entity';
import { CategoryResponseDto } from './dto/category-response.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { MenuCategory } from './entities/menu-category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(MenuCategory)
    private readonly categories: Repository<MenuCategory>,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
  ) {}

  async findAllForRestaurant(
    restaurantId: string,
  ): Promise<CategoryResponseDto[]> {
    const categories = await this.categories.find({ where: { restaurantId } });
    return categories.map((category) =>
      CategoryResponseDto.fromEntity(category),
    );
  }

  async create(
    restaurantId: string,
    dto: CreateCategoryDto,
  ): Promise<CategoryResponseDto> {
    const category = this.categories.create({
      restaurantId,
      name: dto.name,
      description: dto.description ?? null,
      isActive: dto.isActive ?? true,
    });
    return CategoryResponseDto.fromEntity(await this.save(category));
  }

  async update(
    restaurantId: string,
    categoryId: string,
    dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    const category = await this.findOneOrFail(restaurantId, categoryId);
    this.categories.merge(category, dto);
    return CategoryResponseDto.fromEntity(await this.save(category));
  }

  async remove(restaurantId: string, categoryId: string): Promise<void> {
    const category = await this.findOneOrFail(restaurantId, categoryId);

    const productCount = await this.products.count({ where: { categoryId } });
    if (productCount > 0) {
      throw new ConflictException(
        `La catégorie contient encore ${productCount} produit(s)`,
      );
    }

    await this.categories.remove(category);
  }

  private async findOneOrFail(
    restaurantId: string,
    categoryId: string,
  ): Promise<MenuCategory> {
    const category = await this.categories.findOne({
      where: { id: categoryId, restaurantId },
    });
    if (!category) {
      throw new NotFoundException(`Catégorie introuvable : ${categoryId}`);
    }
    return category;
  }

  private async save(category: MenuCategory): Promise<MenuCategory> {
    try {
      return await this.categories.save(category);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          `Une catégorie « ${category.name} » existe déjà dans ce restaurant`,
        );
      }
      throw error;
    }
  }
}
