import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { FindProductsQueryDto } from './dto/find-products-query.dto';
import { ProductDetailResponseDto } from './dto/product-detail-response.dto';
import { ProductSummaryResponseDto } from './dto/product-summary-response.dto';
import { ProductsService } from './products.service';

@Controller({ path: 'restaurants/:idOrSlug/products', version: '1' })
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /** Plats d'un restaurant, chacun avec sa catégorie, avec recherche facultative par nom. */
  @Get()
  findForRestaurant(
    @Param('idOrSlug') idOrSlug: string,
    @Query() query: FindProductsQueryDto,
  ): Promise<ProductSummaryResponseDto[]> {
    return this.productsService.findForRestaurant(idOrSlug, query);
  }

  @Get(':productId')
  findOne(
    @Param('idOrSlug') idOrSlug: string,
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<ProductDetailResponseDto> {
    return this.productsService.findOneForRestaurant(idOrSlug, productId);
  }
}
