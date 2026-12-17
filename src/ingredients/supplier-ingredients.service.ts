import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isUniqueViolation } from '../common/sql/postgres-errors';
import { Product } from '../products/entities/product.entity';
import { Supplier } from '../suppliers/entities/supplier.entity';
import { CreateIngredientDto } from './dto/create-ingredient.dto';
import { IngredientResponseDto } from './dto/ingredient-response.dto';
import { UpdateIngredientDto } from './dto/update-ingredient.dto';
import { Ingredient } from './entities/ingredient.entity';

@Injectable()
export class SupplierIngredientsService {
  constructor(
    @InjectRepository(Ingredient)
    private readonly ingredients: Repository<Ingredient>,
    @InjectRepository(Supplier)
    private readonly suppliers: Repository<Supplier>,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
  ) {}

  async findAll(
    restaurantId: string,
    supplierId: string,
  ): Promise<IngredientResponseDto[]> {
    await this.findSupplierOrFail(restaurantId, supplierId);

    const ingredients = await this.ingredients.find({
      where: { supplierId },
      order: { name: 'ASC' },
    });
    return ingredients.map((ingredient) =>
      IngredientResponseDto.fromEntity(ingredient),
    );
  }

  async create(
    restaurantId: string,
    supplierId: string,
    dto: CreateIngredientDto,
  ): Promise<IngredientResponseDto> {
    await this.findSupplierOrFail(restaurantId, supplierId);

    const ingredient = this.ingredients.create({
      supplierId,
      name: dto.name,
      stockQuantity: dto.stockQuantity,
    });
    return IngredientResponseDto.fromEntity(await this.save(ingredient));
  }

  async update(
    restaurantId: string,
    supplierId: string,
    ingredientId: string,
    dto: UpdateIngredientDto,
  ): Promise<IngredientResponseDto> {
    const ingredient = await this.findOneOrFail(
      restaurantId,
      supplierId,
      ingredientId,
    );
    this.ingredients.merge(ingredient, dto);
    return IngredientResponseDto.fromEntity(await this.save(ingredient));
  }

  async remove(
    restaurantId: string,
    supplierId: string,
    ingredientId: string,
  ): Promise<void> {
    const ingredient = await this.findOneOrFail(
      restaurantId,
      supplierId,
      ingredientId,
    );

    const productCount = await this.products.count({
      where: { ingredients: { id: ingredientId } },
    });
    if (productCount > 0) {
      throw new ConflictException(
        `L'ingrédient est encore utilisé par ${productCount} plat(s)`,
      );
    }

    await this.ingredients.remove(ingredient);
  }

  private async findSupplierOrFail(
    restaurantId: string,
    supplierId: string,
  ): Promise<void> {
    const exists = await this.suppliers.exists({
      where: { id: supplierId, restaurantId },
    });
    if (!exists) {
      throw new NotFoundException(`Fournisseur introuvable : ${supplierId}`);
    }
  }

  private async findOneOrFail(
    restaurantId: string,
    supplierId: string,
    ingredientId: string,
  ): Promise<Ingredient> {
    await this.findSupplierOrFail(restaurantId, supplierId);

    const ingredient = await this.ingredients.findOne({
      where: { id: ingredientId, supplierId },
    });
    if (!ingredient) {
      throw new NotFoundException(`Ingrédient introuvable : ${ingredientId}`);
    }
    return ingredient;
  }

  private async save(ingredient: Ingredient): Promise<Ingredient> {
    try {
      return await this.ingredients.save(ingredient);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          `Un ingrédient « ${ingredient.name} » existe déjà chez ce fournisseur`,
        );
      }
      throw error;
    }
  }
}
