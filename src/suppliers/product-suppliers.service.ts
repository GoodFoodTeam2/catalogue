import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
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
    const product = await this.findProductOrFail(restaurantId, productId);
    return this.toSortedResponse(product.suppliers);
  }

  async replaceForProduct(
    restaurantId: string,
    productId: string,
    supplierIds: string[],
  ): Promise<SupplierResponseDto[]> {
    const product = await this.findProductOrFail(restaurantId, productId);

    const suppliers =
      supplierIds.length === 0
        ? []
        : await this.suppliers.find({
            where: { id: In(supplierIds), restaurantId },
          });
    if (suppliers.length !== supplierIds.length) {
      const found = new Set(suppliers.map((supplier) => supplier.id));
      const unknown = supplierIds.filter((id) => !found.has(id));
      throw new BadRequestException(
        `Fournisseur(s) inconnu(s) pour ce restaurant : ${unknown.join(', ')}`,
      );
    }

    product.suppliers = suppliers;
    await this.products.save(product);

    return this.toSortedResponse(suppliers);
  }

  private async findProductOrFail(
    restaurantId: string,
    productId: string,
  ): Promise<Product> {
    const product = await this.products.findOne({
      where: { id: productId, category: { restaurantId } },
      relations: { suppliers: true },
    });
    if (!product) {
      throw new NotFoundException(`Produit introuvable : ${productId}`);
    }
    return product;
  }

  private toSortedResponse(suppliers: Supplier[]): SupplierResponseDto[] {
    return [...suppliers]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((supplier) => SupplierResponseDto.fromEntity(supplier));
  }
}
