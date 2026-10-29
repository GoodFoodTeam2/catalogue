import { Controller, Get } from '@nestjs/common';
import {
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { BackOffice } from '../auth/decorators/back-office.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/user-role.enum';
import { ManagedRestaurantResponseDto } from './dto/managed-restaurant-response.dto';
import { RestaurantsService } from './restaurants.service';

@ApiTags('Back-office')
@BackOffice()
@Controller({ path: 'back-office/restaurants', version: '1' })
export class BackOfficeRestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  @ApiOperation({
    summary: "Restaurants gérés par l'utilisateur",
    description:
      'Tous les restaurants pour un administrateur, le sien pour un franchisé.',
  })
  @ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide' })
  @ApiForbiddenResponse({ description: 'Rôle non autorisé' })
  async findManaged(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ManagedRestaurantResponseDto[]> {
    const restaurants = await this.restaurantsService.findManageableBy(user);
    return restaurants.map((restaurant) =>
      ManagedRestaurantResponseDto.fromEntity(restaurant),
    );
  }
}
