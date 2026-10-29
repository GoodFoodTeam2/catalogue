import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { FindOptionsRelations, Repository } from 'typeorm';
import { AuthenticatedUser, UserRole } from '../auth/user-role.enum';
import { Restaurant } from './entities/restaurant.entity';

/** Relations nécessaires à la fiche complète d'un restaurant. */
const RESTAURANT_DETAIL_RELATIONS: FindOptionsRelations<Restaurant> = {
  city: { country: true },
  cuisineTypes: true,
  openingHours: true,
};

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

  findManageableBy(user: AuthenticatedUser): Promise<Restaurant[]> {
    return this.restaurants.find({
      where: user.role === UserRole.ADMIN ? {} : { ownerUserId: user.id },
      relations: { city: true },
    });
  }
}
