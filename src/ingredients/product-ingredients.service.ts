import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity';
import { RestaurantIngredientResponseDto } from './dto/restaurant-ingredient-response.dto';
import { Ingredient } from './entities/ingredient.entity';

@Injectable()
export class ProductIngredientsService {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(Ingredient)
    private readonly ingredients: Repository<Ingredient>,
  ) {}

  async findForProduct(
    restaurantId: string,
    productId: string,
  ): Promise<RestaurantIngredientResponseDto[]> {
    const product = await this.findProductOrFail(restaurantId, productId);
    return this.toSortedResponse(product.ingredients);
  }

  async replaceForProduct(
    restaurantId: string,
    productId: string,
    ingredientIds: string[],
  ): Promise<RestaurantIngredientResponseDto[]> {
    const product = await this.findProductOrFail(restaurantId, productId);

    const ingredients =
      ingredientIds.length === 0
        ? []
        : await this.ingredients.find({
            where: { id: In(ingredientIds), supplier: { restaurantId } },
            relations: { supplier: true },
          });
    if (ingredients.length !== ingredientIds.length) {
      const found = new Set(ingredients.map((ingredient) => ingredient.id));
      const unknown = ingredientIds.filter((id) => !found.has(id));
      throw new BadRequestException(
        `Ingrédient(s) inconnu(s) pour ce restaurant : ${unknown.join(', ')}`,
      );
    }

    product.ingredients = ingredients;
    await this.products.save(product);

    return this.toSortedResponse(ingredients);
  }

  private async findProductOrFail(
    restaurantId: string,
    productId: string,
  ): Promise<Product> {
    const product = await this.products.findOne({
      where: { id: productId, category: { restaurantId } },
      relations: { ingredients: { supplier: true } },
    });
    if (!product) {
      throw new NotFoundException(`Produit introuvable : ${productId}`);
    }
    return product;
  }

  private toSortedResponse(
    ingredients: Ingredient[],
  ): RestaurantIngredientResponseDto[] {
    return [...ingredients]
      .sort(
        (a, b) =>
          a.name.localeCompare(b.name) ||
          a.supplier.name.localeCompare(b.supplier.name),
      )
      .map((ingredient) =>
        RestaurantIngredientResponseDto.fromEntity(ingredient),
      );
  }
}
