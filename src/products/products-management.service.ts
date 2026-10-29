import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { AllergenCode } from '../allergens/allergen-code.enum';
import { Allergen } from '../allergens/entities/allergen.entity';
import { MenuCategory } from '../categories/entities/menu-category.entity';
import { isUniqueViolation } from '../common/sql/postgres-errors';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductDetailResponseDto } from './dto/product-detail-response.dto';
import { ProductSummaryResponseDto } from './dto/product-summary-response.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import { ProductsService } from './products.service';

@Injectable()
export class ProductsManagementService {
  constructor(
    private readonly productsService: ProductsService,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(MenuCategory)
    private readonly categories: Repository<MenuCategory>,
    @InjectRepository(Allergen)
    private readonly allergens: Repository<Allergen>,
  ) {}

  findAll(restaurantId: string): Promise<ProductSummaryResponseDto[]> {
    return this.productsService.findSummaries(restaurantId, {
      includeInactiveCategories: true,
    });
  }

  findOne(
    restaurantId: string,
    productId: string,
  ): Promise<ProductDetailResponseDto> {
    return this.productsService.findDetail(restaurantId, productId, {
      includeInactiveCategories: true,
    });
  }

  async create(
    restaurantId: string,
    dto: CreateProductDto,
  ): Promise<ProductDetailResponseDto> {
    await this.assertCategoryBelongsTo(restaurantId, dto.categoryId);

    const product = this.products.create({
      categoryId: dto.categoryId,
      name: dto.name,
      description: dto.description ?? null,
      priceCents: dto.priceCents,
      imageUrl: dto.imageUrl ?? null,
      isVegetarian: dto.isVegetarian ?? false,
      isAvailable: dto.isAvailable ?? true,
      allergens: await this.findAllergens(dto.allergens ?? []),
    });
    const saved = await this.save(product);

    return this.findOne(restaurantId, saved.id);
  }

  async update(
    restaurantId: string,
    productId: string,
    dto: UpdateProductDto,
  ): Promise<ProductDetailResponseDto> {
    const product = await this.findEntityOrFail(restaurantId, productId);
    const { allergens, ...fields } = dto;

    if (fields.categoryId && fields.categoryId !== product.categoryId) {
      await this.assertCategoryBelongsTo(restaurantId, fields.categoryId);
    }
    this.products.merge(product, fields);
    if (allergens) {
      product.allergens = await this.findAllergens(allergens);
    }
    await this.save(product);

    return this.findOne(restaurantId, productId);
  }

  async remove(restaurantId: string, productId: string): Promise<void> {
    const product = await this.findEntityOrFail(restaurantId, productId);
    await this.products.remove(product);
  }

  private async findEntityOrFail(
    restaurantId: string,
    productId: string,
  ): Promise<Product> {
    const product = await this.products.findOne({
      where: { id: productId, category: { restaurantId } },
    });
    if (!product) {
      throw new NotFoundException(`Produit introuvable : ${productId}`);
    }
    return product;
  }

  private async assertCategoryBelongsTo(
    restaurantId: string,
    categoryId: string,
  ): Promise<void> {
    const exists = await this.categories.exists({
      where: { id: categoryId, restaurantId },
    });
    if (!exists) {
      throw new BadRequestException(
        `Catégorie inconnue pour ce restaurant : ${categoryId}`,
      );
    }
  }

  private async findAllergens(codes: AllergenCode[]): Promise<Allergen[]> {
    if (codes.length === 0) {
      return [];
    }
    return this.allergens.find({ where: { code: In(codes) } });
  }

  private async save(product: Product): Promise<Product> {
    try {
      return await this.products.save(product);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          `Un produit « ${product.name} » existe déjà dans cette catégorie`,
        );
      }
      throw error;
    }
  }
}
