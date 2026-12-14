import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity';
import { SupplierResponseDto } from './dto/supplier-response.dto';
import { Supplier } from './entities/supplier.entity';

@Injectable()
export class ProductSuppliersService {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(Supplier)
    private readonly suppliers: Repository<Supplier>,
  ) {}

  async findForProduct(
    restaurantId: string,
    productId: string,
  ): Promise<SupplierResponseDto[]> {
    const exists = await this.products.exists({
      where: { id: productId, category: { restaurantId } },
    });
    if (!exists) {
      throw new NotFoundException(`Produit introuvable : ${productId}`);
    }

    const suppliers = await this.suppliers.find({
      where: { restaurantId, ingredients: { products: { id: productId } } },
      order: { name: 'ASC' },
    });
    return suppliers.map((supplier) =>
      SupplierResponseDto.fromEntity(supplier),
    );
  }
}
