import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { Repository } from 'typeorm';
import { Restaurant } from '../../restaurants/entities/restaurant.entity';
import { AuthenticatedRequest } from '../authenticated-request';
import { UserRole } from '../user-role.enum';

@Injectable()
export class RestaurantAccessGuard implements CanActivate {
  constructor(
    @InjectRepository(Restaurant)
    private readonly restaurants: Repository<Restaurant>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const restaurantId = request.params.restaurantId;
    const { user } = request;

    if (!user) {
      throw new ForbiddenException();
    }
    if (typeof restaurantId !== 'string' || !isUUID(restaurantId)) {
      throw new BadRequestException('restaurantId doit être un UUID');
    }

    const restaurant = await this.restaurants.findOne({
      where: { id: restaurantId },
      select: { id: true, ownerUserId: true },
    });
    if (!restaurant) {
      throw new NotFoundException(`Restaurant introuvable : ${restaurantId}`);
    }

    if (user.role !== UserRole.ADMIN && restaurant.ownerUserId !== user.id) {
      throw new ForbiddenException();
    }
    return true;
  }
}
