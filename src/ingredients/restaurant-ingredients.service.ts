import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsOrder, LessThan, Repository } from 'typeorm';
import { RestaurantIngredientResponseDto } from './dto/restaurant-ingredient-response.dto';
import { Ingredient } from './entities/ingredient.entity';
import { LOW_STOCK_THRESHOLD } from './stock-status';

@Injectable()
export class RestaurantIngredientsService {
  constructor(
    @InjectRepository(Ingredient)
    private readonly ingredients: Repository<Ingredient>,
  ) {}

  async findAll(
    restaurantId: string,
    lowStock = false,
  ): Promise<RestaurantIngredientResponseDto[]> {
    const order: FindOptionsOrder<Ingredient> = lowStock
      ? { stockQuantity: 'ASC', name: 'ASC' }
      : { name: 'ASC' };

    const ingredients = await this.ingredients.find({
      where: {
        supplier: { restaurantId },
        ...(lowStock && { stockQuantity: LessThan(LOW_STOCK_THRESHOLD) }),
      },
      relations: { supplier: true },
      order: { ...order, supplier: { name: 'ASC' } },
    });
    return ingredients.map((ingredient) =>
      RestaurantIngredientResponseDto.fromEntity(ingredient),
    );
  }
}
