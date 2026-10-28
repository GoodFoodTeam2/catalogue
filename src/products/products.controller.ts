import { Controller, Get, Param } from '@nestjs/common';
import { ProductSummaryResponseDto } from './dto/product-summary-response.dto';
import { ProductsService } from './products.service';

@Controller({ path: 'restaurants/:idOrSlug/products', version: '1' })
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /** Plats d'un restaurant, chacun avec sa catégorie. */
  @Get()
  findForRestaurant(
    @Param('idOrSlug') idOrSlug: string,
  ): Promise<ProductSummaryResponseDto[]> {
    return this.productsService.findForRestaurant(idOrSlug);
  }
}
