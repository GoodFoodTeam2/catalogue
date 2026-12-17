import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { AuthenticatedUser, UserRole } from '../auth/user-role.enum';
import { slugify } from '../common/slugify';
import { isUniqueViolation } from '../common/sql/postgres-errors';
import { CuisineType } from '../cuisine-types/entities/cuisine-type.entity';
import { City } from '../geography/entities/city.entity';
import { Product } from '../products/entities/product.entity';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { ManagedRestaurantDetailResponseDto } from './dto/managed-restaurant-detail-response.dto';
import { OpeningHourInputDto } from './dto/opening-hour-input.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { OpeningHour } from './entities/opening-hour.entity';
import { Restaurant } from './entities/restaurant.entity';

const DETAIL_RELATIONS = {
  city: { country: true },
  cuisineTypes: true,
  openingHours: true,
} as const;

const ADMIN_ONLY_FIELDS = ['slug', 'ownerUserId', 'isActive'] as const;

@Injectable()
export class RestaurantsManagementService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Restaurant)
    private readonly restaurants: Repository<Restaurant>,
    @InjectRepository(City)
    private readonly cities: Repository<City>,
    @InjectRepository(CuisineType)
    private readonly cuisineTypes: Repository<CuisineType>,
  ) {}

  async findOne(
    restaurantId: string,
  ): Promise<ManagedRestaurantDetailResponseDto> {
    const restaurant = await this.restaurants.findOne({
      where: { id: restaurantId },
      relations: DETAIL_RELATIONS,
    });
    if (!restaurant) {
      throw new NotFoundException(`Restaurant introuvable : ${restaurantId}`);
    }
    return ManagedRestaurantDetailResponseDto.fromEntity(restaurant);
  }

  async create(
    dto: CreateRestaurantDto,
  ): Promise<ManagedRestaurantDetailResponseDto> {
    const { cuisineTypeIds, openingHours, ...fields } = dto;
    const slug = dto.slug ?? slugify(dto.name);
    if (!slug) {
      throw new BadRequestException(
        'Impossible de déduire un slug du nom : renseigner slug',
      );
    }

    await this.assertCityExists(dto.cityId);
    const cuisineTypes = await this.findCuisineTypes(cuisineTypeIds ?? []);
    const slots = openingHours ?? [];
    this.assertValidOpeningHours(slots);

    const id = await this.saveInTransaction(slug, async (manager) => {
      const restaurant = await manager.save(
        manager.create(Restaurant, {
          ...fields,
          slug,
          description: dto.description ?? null,
          phone: dto.phone ?? null,
          email: dto.email ?? null,
          addressLine2: dto.addressLine2 ?? null,
          logoUrl: dto.logoUrl ?? null,
          coverImageUrl: dto.coverImageUrl ?? null,
          ownerUserId: dto.ownerUserId ?? null,
          cuisineTypes,
        }),
      );
      await this.insertOpeningHours(manager, restaurant.id, slots);
      return restaurant.id;
    });

    return this.findOne(id);
  }

  async update(
    user: AuthenticatedUser,
    restaurantId: string,
    dto: UpdateRestaurantDto,
  ): Promise<ManagedRestaurantDetailResponseDto> {
    this.assertMayChange(user, dto);

    const { cuisineTypeIds, openingHours, ...fields } = dto;
    const restaurant = await this.restaurants.findOne({
      where: { id: restaurantId },
      relations: { cuisineTypes: true },
    });
    if (!restaurant) {
      throw new NotFoundException(`Restaurant introuvable : ${restaurantId}`);
    }

    if (fields.cityId !== undefined) {
      await this.assertCityExists(fields.cityId);
    }
    if (cuisineTypeIds !== undefined) {
      restaurant.cuisineTypes = await this.findCuisineTypes(cuisineTypeIds);
    }
    if (openingHours !== undefined) {
      this.assertValidOpeningHours(openingHours);
    }
    Object.assign(restaurant, withoutUndefined(fields));

    await this.saveInTransaction(restaurant.slug, async (manager) => {
      await manager.save(restaurant);
      if (openingHours !== undefined) {
        await manager.delete(OpeningHour, { restaurantId });
        await this.insertOpeningHours(manager, restaurantId, openingHours);
      }
    });

    return this.findOne(restaurantId);
  }

  async remove(restaurantId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await manager
        .createQueryBuilder()
        .delete()
        .from(Product)
        .where(
          'category_id IN (SELECT id FROM menu_categories WHERE restaurant_id = :restaurantId)',
          { restaurantId },
        )
        .execute();
      const { affected } = await manager.delete(Restaurant, restaurantId);
      if (!affected) {
        throw new NotFoundException(`Restaurant introuvable : ${restaurantId}`);
      }
    });
  }

  private assertMayChange(
    user: AuthenticatedUser,
    dto: UpdateRestaurantDto,
  ): void {
    if (user.role === UserRole.ADMIN) {
      return;
    }
    const forbidden = ADMIN_ONLY_FIELDS.filter(
      (field) => dto[field] !== undefined,
    );
    if (forbidden.length > 0) {
      throw new ForbiddenException(
        `Seul un administrateur peut modifier : ${forbidden.join(', ')}`,
      );
    }
  }

  private async assertCityExists(cityId: string): Promise<void> {
    if (!(await this.cities.existsBy({ id: cityId }))) {
      throw new BadRequestException(`Ville introuvable : ${cityId}`);
    }
  }

  private async findCuisineTypes(ids: string[]): Promise<CuisineType[]> {
    if (ids.length === 0) {
      return [];
    }
    const cuisineTypes = await this.cuisineTypes.findBy({ id: In(ids) });
    if (cuisineTypes.length !== ids.length) {
      const known = new Set(cuisineTypes.map(({ id }) => id));
      const unknown = ids.filter((id) => !known.has(id));
      throw new BadRequestException(
        `Types de cuisine introuvables : ${unknown.join(', ')}`,
      );
    }
    return cuisineTypes;
  }

  private assertValidOpeningHours(slots: OpeningHourInputDto[]): void {
    for (const { dayOfWeek, opensAt, closesAt } of slots) {
      if (closesAt <= opensAt) {
        throw new BadRequestException(
          `Jour ${dayOfWeek} : la fermeture (${closesAt}) doit suivre l'ouverture (${opensAt})`,
        );
      }
    }

    const sorted = [...slots].sort(
      (a, b) => a.dayOfWeek - b.dayOfWeek || a.opensAt.localeCompare(b.opensAt),
    );
    for (let index = 1; index < sorted.length; index += 1) {
      const previous = sorted[index - 1];
      const current = sorted[index];
      if (
        previous.dayOfWeek === current.dayOfWeek &&
        current.opensAt < previous.closesAt
      ) {
        throw new BadRequestException(
          `Jour ${current.dayOfWeek} : les créneaux ${previous.opensAt}-${previous.closesAt} et ${current.opensAt}-${current.closesAt} se chevauchent`,
        );
      }
    }
  }

  private async insertOpeningHours(
    manager: DataSource['manager'],
    restaurantId: string,
    slots: OpeningHourInputDto[],
  ): Promise<void> {
    if (slots.length === 0) {
      return;
    }
    await manager.save(
      slots.map((slot) =>
        manager.create(OpeningHour, { ...slot, restaurantId }),
      ),
    );
  }

  private async saveInTransaction<T>(
    slug: string,
    work: (manager: DataSource['manager']) => Promise<T>,
  ): Promise<T> {
    try {
      return await this.dataSource.transaction(work);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(`Le slug « ${slug} » est déjà utilisé`);
      }
      throw error;
    }
  }
}

function withoutUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, field]) => field !== undefined),
  ) as Partial<T>;
}
