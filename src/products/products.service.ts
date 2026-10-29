import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository, SelectQueryBuilder } from 'typeorm';
import { escapeLikePattern } from '../common/sql/escape-like-pattern';
import { RestaurantsService } from '../restaurants/restaurants.service';
import { FindProductsQueryDto } from './dto/find-products-query.dto';
import { ProductDetailResponseDto } from './dto/product-detail-response.dto';
import { ProductSummaryResponseDto } from './dto/product-summary-response.dto';
import { OptionGroup } from './entities/option-group.entity';
import { Product } from './entities/product.entity';

const FUZZY_SEARCH_THRESHOLD = 0.5;
const FUZZY_SEARCH_MIN_LENGTH = 4;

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
   * Recherche facultative sur le nom. Trois requêtes au total, quel que soit
   * le nombre de produits.
   */
  async findForRestaurant(
    restaurantIdOrSlug: string,
    { search }: FindProductsQueryDto = {},
  ): Promise<ProductSummaryResponseDto[]> {
    const restaurant = await this.restaurantsService.findActiveByIdOrSlug(
      restaurantIdOrSlug,
      {},
    );

    const query = this.products
      .createQueryBuilder('product')
      .innerJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.allergens', 'allergen')
      .where('category.restaurantId = :restaurantId', {
        restaurantId: restaurant.id,
      })
      .andWhere('category.isActive = true');
    if (search) {
      this.applySearch(query, search);
    }
    const products = await query.getMany();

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

  async findOneForRestaurant(
    restaurantIdOrSlug: string,
    productId: string,
  ): Promise<ProductDetailResponseDto> {
    const restaurant = await this.restaurantsService.findActiveByIdOrSlug(
      restaurantIdOrSlug,
      {},
    );

    const product = await this.products
      .createQueryBuilder('product')
      .innerJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.allergens', 'allergen')
      .leftJoinAndSelect('product.optionGroups', 'optionGroup')
      .leftJoinAndSelect('optionGroup.options', 'option')
      .where('product.id = :productId', { productId })
      .andWhere('category.restaurantId = :restaurantId', {
        restaurantId: restaurant.id,
      })
      .andWhere('category.isActive = true')
      .getOne();

    if (!product) {
      throw new NotFoundException(`Produit introuvable : ${productId}`);
    }
    return ProductDetailResponseDto.fromEntity(product);
  }

  private applySearch(
    query: SelectQueryBuilder<Product>,
    search: string,
  ): void {
    query.andWhere(
      new Brackets((match) => {
        match.where('unaccent(product.name) ILIKE unaccent(:searchPattern)', {
          searchPattern: `%${escapeLikePattern(search)}%`,
        });

        if (search.length >= FUZZY_SEARCH_MIN_LENGTH) {
          match.orWhere(
            'word_similarity(unaccent(:searchTerm), unaccent(product.name)) >= :searchThreshold',
            { searchTerm: search, searchThreshold: FUZZY_SEARCH_THRESHOLD },
          );
        }
      }),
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
