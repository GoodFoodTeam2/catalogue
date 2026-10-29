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
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { BackOfficeRestaurant } from '../auth/decorators/back-office.decorator';
import { CategoriesService } from './categories.service';
import { CategoryResponseDto } from './dto/category-response.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@ApiTags('Back-office')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide' })
@ApiForbiddenResponse({
  description: "Rôle non autorisé ou restaurant d'un autre franchisé",
})
@BackOfficeRestaurant()
@Controller({
  path: 'back-office/restaurants/:restaurantId/categories',
  version: '1',
})
export class BackOfficeCategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: "Catégories d'un restaurant, actives ou non" })
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
  ): Promise<CategoryResponseDto[]> {
    return this.categoriesService.findAllForRestaurant(restaurantId);
  }

  @Post()
  @ApiOperation({ summary: 'Créer une catégorie' })
  @ApiConflictResponse({ description: 'Nom déjà utilisé dans ce restaurant' })
  create(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Body() dto: CreateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.create(restaurantId, dto);
  }

  @Patch(':categoryId')
  @ApiOperation({ summary: 'Modifier, activer ou désactiver une catégorie' })
  @ApiNotFoundResponse({ description: 'Catégorie absente de ce restaurant' })
  @ApiConflictResponse({ description: 'Nom déjà utilisé dans ce restaurant' })
  update(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Body() dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.update(restaurantId, categoryId, dto);
  }

  @Delete(':categoryId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer une catégorie vide' })
  @ApiNotFoundResponse({ description: 'Catégorie absente de ce restaurant' })
  @ApiConflictResponse({
    description: 'La catégorie contient encore des produits',
  })
  remove(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
  ): Promise<void> {
    return this.categoriesService.remove(restaurantId, categoryId);
  }
}
