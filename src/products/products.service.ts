import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { matchesName } from '../common/sql/name-search';
import { RestaurantsService } from '../restaurants/restaurants.service';
import { FindProductsQueryDto } from './dto/find-products-query.dto';
import { ProductDetailResponseDto } from './dto/product-detail-response.dto';
import { ProductSummaryResponseDto } from './dto/product-summary-response.dto';
import { ProductOption } from './entities/product-option.entity';
import { Product } from './entities/product.entity';

interface ProductQueryOptions {
  search?: string;
  includeInactiveCategories?: boolean;
}

@Injectable()
export class ProductsService {
  constructor(
    private readonly restaurantsService: RestaurantsService,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(ProductOption)
    private readonly productOptions: Repository<ProductOption>,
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
    return this.findSummaries(restaurant.id, { search });
  }

  async findOneForRestaurant(
    restaurantIdOrSlug: string,
    productId: string,
  ): Promise<ProductDetailResponseDto> {
    const restaurant = await this.restaurantsService.findActiveByIdOrSlug(
      restaurantIdOrSlug,
      {},
    );
    return this.findDetail(restaurant.id, productId);
  }

  async findSummaries(
    restaurantId: string,
    { search, includeInactiveCategories = false }: ProductQueryOptions = {},
  ): Promise<ProductSummaryResponseDto[]> {
    const query = this.restaurantProductsQuery(
      restaurantId,
      includeInactiveCategories,
    );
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

  async findDetail(
    restaurantId: string,
    productId: string,
    { includeInactiveCategories = false }: ProductQueryOptions = {},
  ): Promise<ProductDetailResponseDto> {
    const product = await this.restaurantProductsQuery(
      restaurantId,
      includeInactiveCategories,
    )
      .leftJoinAndSelect('product.options', 'option')
      .leftJoinAndSelect('option.choices', 'choice')
      .andWhere('product.id = :productId', { productId })
      .getOne();

    if (!product) {
      throw new NotFoundException(`Produit introuvable : ${productId}`);
    }
    return ProductDetailResponseDto.fromEntity(product);
  }

  private restaurantProductsQuery(
    restaurantId: string,
    includeInactiveCategories: boolean,
  ): SelectQueryBuilder<Product> {
    const query = this.products
      .createQueryBuilder('product')
      .innerJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.allergens', 'allergen')
      .where('category.restaurantId = :restaurantId', { restaurantId });

    if (!includeInactiveCategories) {
      query.andWhere('category.isActive = true');
    }
    return query;
  }

  private applySearch(
    query: SelectQueryBuilder<Product>,
    search: string,
  ): void {
    query.andWhere(matchesName('product.name', search, 'search'));
  }

  private async findProductIdsWithOptions(
    productIds: string[],
  ): Promise<Set<string>> {
    if (productIds.length === 0) {
      return new Set();
    }

    const rows = await this.productOptions
      .createQueryBuilder('option')
      .select('DISTINCT option.productId', 'productId')
      .where('option.productId IN (:...productIds)', { productIds })
      .getRawMany<{ productId: string }>();

    return new Set(rows.map((row) => row.productId));
  }
}
