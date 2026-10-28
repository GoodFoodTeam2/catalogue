import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { FindProductsQueryDto } from './dto/find-products-query.dto';
import { ProductDetailResponseDto } from './dto/product-detail-response.dto';
import { ProductSummaryResponseDto } from './dto/product-summary-response.dto';
import { ProductsService } from './products.service';

@ApiTags('Produits')
@ApiParam({
  name: 'idOrSlug',
  description: 'Identifiant (UUID) ou slug du restaurant',
  example: 'smash-capitole',
})
@Controller({ path: 'restaurants/:idOrSlug/products', version: '1' })
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({
    summary: "Produits d'un restaurant",
    description:
      'Liste non triée, chaque produit avec sa catégorie. Recherche facultative sur le nom, sans tenir compte des accents ni de la casse, tolérante aux fautes de frappe à partir de 4 caractères.',
  })
  @ApiBadRequestResponse({ description: 'Paramètre invalide ou inconnu' })
  @ApiNotFoundResponse({ description: 'Restaurant inconnu ou inactif' })
  findForRestaurant(
    @Param('idOrSlug') idOrSlug: string,
    @Query() query: FindProductsQueryDto,
  ): Promise<ProductSummaryResponseDto[]> {
    return this.productsService.findForRestaurant(idOrSlug, query);
  }

  @Get(':productId')
  @ApiOperation({
    summary: "Fiche détaillée d'un produit",
    description:
      'Champs de la liste, plus les groupes d’options nécessaires au formulaire de choix.',
  })
  @ApiBadRequestResponse({
    description: "Identifiant de produit qui n'est pas un UUID",
  })
  @ApiNotFoundResponse({
    description:
      'Restaurant inconnu ou inactif, produit inexistant, d’un autre restaurant ou dans une catégorie désactivée',
  })
  findOne(
    @Param('idOrSlug') idOrSlug: string,
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<ProductDetailResponseDto> {
    return this.productsService.findOneForRestaurant(idOrSlug, productId);
  }
}
