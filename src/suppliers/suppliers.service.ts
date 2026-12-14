import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isUniqueViolation } from '../common/sql/postgres-errors';
import { Ingredient } from '../ingredients/entities/ingredient.entity';
import { Product } from '../products/entities/product.entity';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { SupplierProductResponseDto } from './dto/supplier-product-response.dto';
import { SupplierResponseDto } from './dto/supplier-response.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { Supplier } from './entities/supplier.entity';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(Supplier)
    private readonly suppliers: Repository<Supplier>,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(Ingredient)
    private readonly ingredients: Repository<Ingredient>,
  ) {}

  async findAllForRestaurant(
    restaurantId: string,
  ): Promise<SupplierResponseDto[]> {
    const suppliers = await this.suppliers.find({
      where: { restaurantId },
      order: { name: 'ASC' },
    });
    return suppliers.map((supplier) =>
      SupplierResponseDto.fromEntity(supplier),
    );
  }

  async create(
    restaurantId: string,
    dto: CreateSupplierDto,
  ): Promise<SupplierResponseDto> {
    const supplier = this.suppliers.create({
      restaurantId,
      name: dto.name,
      contactName: dto.contactName ?? null,
      email: dto.email ?? null,
      phone: dto.phone ?? null,
      notes: dto.notes ?? null,
    });
    return SupplierResponseDto.fromEntity(await this.save(supplier));
  }

  async update(
    restaurantId: string,
    supplierId: string,
    dto: UpdateSupplierDto,
  ): Promise<SupplierResponseDto> {
    const supplier = await this.findOneOrFail(restaurantId, supplierId);
    this.suppliers.merge(supplier, dto);
    return SupplierResponseDto.fromEntity(await this.save(supplier));
  }

  async findProducts(
    restaurantId: string,
    supplierId: string,
  ): Promise<SupplierProductResponseDto[]> {
    await this.findOneOrFail(restaurantId, supplierId);

    const products = await this.products.find({
      where: { suppliers: { id: supplierId } },
      relations: { category: true },
      order: { name: 'ASC' },
    });
    return products.map((product) =>
      SupplierProductResponseDto.fromEntity(product),
    );
  }

  async remove(restaurantId: string, supplierId: string): Promise<void> {
    const supplier = await this.findOneOrFail(restaurantId, supplierId);

    const productCount = await this.products.count({
      where: { suppliers: { id: supplierId } },
    });
    if (productCount > 0) {
      throw new ConflictException(
        `Le fournisseur est encore associé à ${productCount} plat(s)`,
      );
    }

    const ingredientCount = await this.ingredients.count({
      where: { supplierId },
    });
    if (ingredientCount > 0) {
      throw new ConflictException(
        `Le fournisseur a encore ${ingredientCount} ingrédient(s)`,
      );
    }

    await this.suppliers.remove(supplier);
  }

  private async findOneOrFail(
    restaurantId: string,
    supplierId: string,
  ): Promise<Supplier> {
    const supplier = await this.suppliers.findOne({
      where: { id: supplierId, restaurantId },
    });
    if (!supplier) {
      throw new NotFoundException(`Fournisseur introuvable : ${supplierId}`);
    }
    return supplier;
  }

  private async save(supplier: Supplier): Promise<Supplier> {
    try {
      return await this.suppliers.save(supplier);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          `Un fournisseur « ${supplier.name} » existe déjà dans ce restaurant`,
        );
      }
      throw error;
    }
  }
}
