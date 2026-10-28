import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { Repository } from 'typeorm';
import { Restaurant } from './entities/restaurant.entity';

@Injectable()
export class RestaurantsService {
  constructor(
    @InjectRepository(Restaurant)
    private readonly restaurants: Repository<Restaurant>,
  ) {}

  /**
   * Restaurant actif, recherché par identifiant (UUID) ou par slug.
   * Un restaurant inactif est traité comme inexistant pour les clients.
   */
  async findActiveByIdOrSlug(idOrSlug: string): Promise<Restaurant> {
    const restaurant = await this.restaurants.findOne({
      where: isUUID(idOrSlug)
        ? { id: idOrSlug, isActive: true }
        : { slug: idOrSlug, isActive: true },
      relations: {
        city: { country: true },
        cuisineTypes: true,
        openingHours: true,
      },
    });

    if (!restaurant) {
      throw new NotFoundException(`Restaurant introuvable : ${idOrSlug}`);
    }
    return restaurant;
  }
}
