import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import {
  Brackets,
  FindOptionsRelations,
  In,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { AuthenticatedUser, UserRole } from '../auth/user-role.enum';
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  PaginationQueryDto,
} from '../common/dto/pagination-query.dto';
import { matchesName } from '../common/sql/name-search';
import { Product } from '../products/entities/product.entity';
import { FindRestaurantsQueryDto } from './dto/find-restaurants-query.dto';
import { ManagedRestaurantPageResponseDto } from './dto/managed-restaurant-page-response.dto';
import { ManagedRestaurantResponseDto } from './dto/managed-restaurant-response.dto';
import { RestaurantPageResponseDto } from './dto/restaurant-page-response.dto';
import { RestaurantSummaryResponseDto } from './dto/restaurant-summary-response.dto';
import { Restaurant } from './entities/restaurant.entity';

/** Relations nécessaires à la fiche complète d'un restaurant. */
const RESTAURANT_DETAIL_RELATIONS: FindOptionsRelations<Restaurant> = {
  city: { country: true },
  cuisineTypes: true,
  openingHours: true,
};

const DISTANCE_KM_SQL = `6371 * 2 * asin(least(1, sqrt(
  power(sin(radians(restaurant.latitude - :latitude) / 2), 2) +
  cos(radians(:latitude)) * cos(radians(restaurant.latitude)) *
  power(sin(radians(restaurant.longitude - :longitude) / 2), 2)
)))`;

@Injectable()
export class RestaurantsService {
  constructor(
    @InjectRepository(Restaurant)
    private readonly restaurants: Repository<Restaurant>,
  ) {}

  /**
   * Restaurant actif, recherché par identifiant (UUID) ou par slug.
   * Un restaurant inactif est traité comme inexistant pour les clients.
   * Par défaut, charge les relations de la fiche complète.
   */
  async findActiveByIdOrSlug(
    idOrSlug: string,
    relations: FindOptionsRelations<Restaurant> = RESTAURANT_DETAIL_RELATIONS,
  ): Promise<Restaurant> {
    const restaurant = await this.restaurants.findOne({
      where: isUUID(idOrSlug)
        ? { id: idOrSlug, isActive: true }
        : { slug: idOrSlug, isActive: true },
      relations,
    });

    if (!restaurant) {
      throw new NotFoundException(`Restaurant introuvable : ${idOrSlug}`);
    }
    return restaurant;
  }

  async findActive(
    query: FindRestaurantsQueryDto = {},
  ): Promise<RestaurantPageResponseDto> {
    const {
      search,
      latitude,
      longitude,
      page = DEFAULT_PAGE,
      limit = DEFAULT_PAGE_SIZE,
    } = query;

    const filtered = this.restaurants
      .createQueryBuilder('restaurant')
      .where('restaurant.isActive = true');
    if (search) {
      this.applySearch(filtered, search);
    }
    const total = await filtered.getCount();

    const pageQuery = filtered.clone().select('restaurant.id', 'id');
    if (latitude !== undefined && longitude !== undefined) {
      pageQuery
        .addSelect(DISTANCE_KM_SQL, 'distance')
        .setParameters({ latitude, longitude })
        .orderBy('distance', 'ASC')
        .addOrderBy('restaurant.name', 'ASC');
    } else {
      pageQuery.orderBy('restaurant.name', 'ASC');
    }
    const rows = await pageQuery
      .addOrderBy('restaurant.id', 'ASC')
      .offset((page - 1) * limit)
      .limit(limit)
      .getRawMany<{ id: string; distance?: number | string }>();

    const restaurants = rows.length
      ? await this.restaurants.find({
          where: { id: In(rows.map((row) => row.id)) },
          relations: { city: { country: true }, cuisineTypes: true },
        })
      : [];
    const byId = new Map(restaurants.map((entity) => [entity.id, entity]));

    return {
      items: rows.flatMap((row) => {
        const restaurant = byId.get(row.id);
        return restaurant
          ? [
              RestaurantSummaryResponseDto.fromEntity(
                restaurant,
                row.distance === undefined ? null : Number(row.distance),
              ),
            ]
          : [];
      }),
      total,
      page,
      limit,
    };
  }

  async findManageableBy(
    user: AuthenticatedUser,
    { page = DEFAULT_PAGE, limit = DEFAULT_PAGE_SIZE }: PaginationQueryDto = {},
  ): Promise<ManagedRestaurantPageResponseDto> {
    const [restaurants, total] = await this.restaurants.findAndCount({
      where: user.role === UserRole.ADMIN ? {} : { ownerUserId: user.id },
      relations: { city: true },
      order: { name: 'ASC', id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items: restaurants.map((restaurant) =>
        ManagedRestaurantResponseDto.fromEntity(restaurant),
      ),
      total,
      page,
      limit,
    };
  }

  private applySearch(
    query: SelectQueryBuilder<Restaurant>,
    search: string,
  ): void {
    const productMatch = query
      .subQuery()
      .select('1')
      .from(Product, 'product')
      .innerJoin('product.category', 'category')
      .where('category.restaurantId = restaurant.id')
      .andWhere('category.isActive = true')
      .andWhere(matchesName('product.name', search, 'productSearch'))
      .getQuery();

    query.andWhere(
      new Brackets((match) => {
        match
          .where(matchesName('restaurant.name', search, 'restaurantSearch'))
          .orWhere(`EXISTS ${productMatch}`);
      }),
    );
  }
}
