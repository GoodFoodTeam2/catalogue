import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { BackOffice } from '../auth/decorators/back-office.decorator';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RestaurantAccessGuard } from '../auth/guards/restaurant-access.guard';
import { UserRole } from '../auth/user-role.enum';
import type { AuthenticatedUser } from '../auth/user-role.enum';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { ManagedRestaurantDetailResponseDto } from './dto/managed-restaurant-detail-response.dto';
import { ManagedRestaurantPageResponseDto } from './dto/managed-restaurant-page-response.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { RestaurantsManagementService } from './restaurants-management.service';
import { RestaurantsService } from './restaurants.service';

@ApiTags('Back-office')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide' })
@ApiForbiddenResponse({ description: 'Rôle non autorisé' })
@BackOffice()
@Controller({ path: 'back-office/restaurants', version: '1' })
export class BackOfficeRestaurantsController {
  constructor(
    private readonly restaurantsService: RestaurantsService,
    private readonly managementService: RestaurantsManagementService,
  ) {}

  @Get()
  @ApiBadRequestResponse({ description: 'Paramètre invalide ou inconnu' })
  @ApiOperation({
    summary: "Restaurants gérés par l'utilisateur",
    description:
      'Tous les restaurants pour un administrateur, le sien pour un franchisé. Paginé (`page`, `limit`, 20 par page par défaut, 100 au plus), trié par nom.',
  })
  findManaged(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ): Promise<ManagedRestaurantPageResponseDto> {
    return this.restaurantsService.findManageableBy(user, query);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Créer un restaurant',
    description:
      'Réservé aux administrateurs. Sans slug, il est déduit du nom. Les types de cuisine et les horaires hebdomadaires sont facultatifs.',
  })
  @ApiBadRequestResponse({
    description: 'Données invalides, ville ou type de cuisine inconnu',
  })
  @ApiConflictResponse({ description: 'Slug déjà utilisé' })
  create(
    @Body() dto: CreateRestaurantDto,
  ): Promise<ManagedRestaurantDetailResponseDto> {
    return this.managementService.create(dto);
  }

  @Get(':restaurantId')
  @UseGuards(RestaurantAccessGuard)
  @ApiOperation({
    summary: "Fiche d'un restaurant géré, active ou non",
    description:
      'Fiche publique complétée du propriétaire, du statut et des identifiants (ville, types de cuisine) à renvoyer à la modification.',
  })
  @ApiForbiddenResponse({ description: "Restaurant d'un autre franchisé" })
  @ApiNotFoundResponse({ description: 'Restaurant inconnu' })
  findOne(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
  ): Promise<ManagedRestaurantDetailResponseDto> {
    return this.managementService.findOne(restaurantId);
  }

  @Patch(':restaurantId')
  @UseGuards(RestaurantAccessGuard)
  @ApiOperation({
    summary: 'Modifier un restaurant',
    description:
      'Administrateur, ou franchisé propriétaire du restaurant. Seuls les champs envoyés changent ; null efface un champ facultatif. `cuisineTypeIds` et `openingHours` remplacent la liste complète. Seul un administrateur peut modifier `slug`, `ownerUserId` et `isActive`.',
  })
  @ApiBadRequestResponse({
    description: 'Données invalides, ville ou type de cuisine inconnu',
  })
  @ApiForbiddenResponse({
    description:
      "Restaurant d'un autre franchisé, ou champ réservé aux administrateurs",
  })
  @ApiNotFoundResponse({ description: 'Restaurant inconnu' })
  @ApiConflictResponse({ description: 'Slug déjà utilisé' })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Body() dto: UpdateRestaurantDto,
  ): Promise<ManagedRestaurantDetailResponseDto> {
    return this.managementService.update(user, restaurantId, dto);
  }

  @Delete(':restaurantId')
  @Roles(UserRole.ADMIN)
  @UseGuards(RestaurantAccessGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Supprimer un restaurant',
    description:
      'Réservé aux administrateurs. Suppression définitive du restaurant et de tout ce qui lui appartient : horaires, carte (catégories, produits, options), fournisseurs et ingrédients. Pour le retirer de l’application sans rien perdre, passer `isActive` à false.',
  })
  @ApiNotFoundResponse({ description: 'Restaurant inconnu' })
  remove(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
  ): Promise<void> {
    return this.managementService.remove(restaurantId);
  }
}
