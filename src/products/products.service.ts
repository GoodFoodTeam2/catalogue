import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RestaurantsService } from '../restaurants/restaurants.service';
import { ProductSummaryResponseDto } from './dto/product-summary-response.dto';
import { OptionGroup } from './entities/option-group.entity';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    private readonly restaurantsService: RestaurantsService,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(OptionGroup)
    private readonly optionGroups: Repository<OptionGroup>,
  ) {}

  /**
   * Produits d'un restaurant actif, hors catégories désactivées, avec leur catégorie
   * et leurs allergènes. Non triés : le front regroupe par catégorie et trie.
   * Trois requêtes au total, quel que soit le nombre de produits.
   */
  async findForRestaurant(
    restaurantIdOrSlug: string,
  ): Promise<ProductSummaryResponseDto[]> {
    const restaurant = await this.restaurantsService.findActiveByIdOrSlug(
      restaurantIdOrSlug,
      {},
    );

    const products = await this.products
      .createQueryBuilder('product')
      .innerJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.allergens', 'allergen')
      .where('category.restaurantId = :restaurantId', {
        restaurantId: restaurant.id,
      })
      .andWhere('category.isActive = true')
      .getMany();

    const productIdsWithOptions = await this.findProductIdsWithOptions(
      products.map((product) => product.id),
    );

    return products.map((product) =>
      ProductSummaryResponseDto.fromEntity(
        product,
        productIdsWithOptions.has(product.id),
      ),
    );
  }

  private async findProductIdsWithOptions(
    productIds: string[],
  ): Promise<Set<string>> {
    if (productIds.length === 0) {
      return new Set();
    }

    const rows = await this.optionGroups
      .createQueryBuilder('optionGroup')
      .select('DISTINCT optionGroup.productId', 'productId')
      .where('optionGroup.productId IN (:...productIds)', { productIds })
      .getRawMany<{ productId: string }>();

    return new Set(rows.map((row) => row.productId));
  }
}
