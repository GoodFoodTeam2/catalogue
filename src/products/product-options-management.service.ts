import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { ProductOptionResponseDto } from './dto/product-detail-response.dto';
import { WriteOptionChoiceDto, WriteOptionDto } from './dto/write-option.dto';
import { OptionChoice } from './entities/option-choice.entity';
import { ProductOption } from './entities/product-option.entity';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductOptionsManagementService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(ProductOption)
    private readonly options: Repository<ProductOption>,
  ) {}

  async create(
    restaurantId: string,
    productId: string,
    dto: WriteOptionDto,
  ): Promise<ProductOptionResponseDto> {
    await this.assertProductBelongsTo(restaurantId, productId);
    assertSelectionRules(dto);
    if (dto.choices.some((choice) => choice.id)) {
      throw new BadRequestException(
        'Les choix d’une nouvelle option ne doivent pas avoir d’id',
      );
    }

    const option = this.options.create({
      productId,
      ...optionFields(dto),
      choices: dto.choices.map((choice) => choiceFields(choice)),
    });
    const saved = await this.options.save(option);

    return this.findOne(this.dataSource.manager, saved.id);
  }

  async replace(
    restaurantId: string,
    productId: string,
    optionId: string,
    dto: WriteOptionDto,
  ): Promise<ProductOptionResponseDto> {
    assertSelectionRules(dto);

    return this.dataSource.transaction(async (manager) => {
      const option = await this.findEntityOrFail(
        manager,
        restaurantId,
        productId,
        optionId,
      );

      const existingById = new Map(
        option.choices.map((choice) => [choice.id, choice]),
      );
      const submittedIds = dto.choices.flatMap((choice) =>
        choice.id ? [choice.id] : [],
      );
      if (new Set(submittedIds).size !== submittedIds.length) {
        throw new BadRequestException('Un même choix apparaît deux fois');
      }
      const unknownId = submittedIds.find((id) => !existingById.has(id));
      if (unknownId) {
        throw new BadRequestException(
          `Choix inconnu pour cette option : ${unknownId}`,
        );
      }

      const removed = option.choices.filter(
        (choice) => !submittedIds.includes(choice.id),
      );
      await manager.remove(removed);

      manager.merge(ProductOption, option, optionFields(dto));
      option.choices = dto.choices.map((choice): OptionChoice => {
        const existing = choice.id ? existingById.get(choice.id) : undefined;
        return existing
          ? Object.assign(existing, choiceFields(choice))
          : manager.create(OptionChoice, choiceFields(choice));
      });
      await manager.save(option);

      return this.findOne(manager, optionId);
    });
  }

  async remove(
    restaurantId: string,
    productId: string,
    optionId: string,
  ): Promise<void> {
    const option = await this.findEntityOrFail(
      this.dataSource.manager,
      restaurantId,
      productId,
      optionId,
    );
    await this.options.remove(option);
  }

  private async assertProductBelongsTo(
    restaurantId: string,
    productId: string,
  ): Promise<void> {
    const exists = await this.products.exists({
      where: { id: productId, category: { restaurantId } },
    });
    if (!exists) {
      throw new NotFoundException(`Produit introuvable : ${productId}`);
    }
  }

  private async findEntityOrFail(
    manager: EntityManager,
    restaurantId: string,
    productId: string,
    optionId: string,
  ): Promise<ProductOption> {
    const option = await manager.findOne(ProductOption, {
      where: {
        id: optionId,
        productId,
        product: { category: { restaurantId } },
      },
      relations: { choices: true },
    });
    if (!option) {
      throw new NotFoundException(`Option introuvable : ${optionId}`);
    }
    return option;
  }

  private async findOne(
    manager: EntityManager,
    optionId: string,
  ): Promise<ProductOptionResponseDto> {
    const option = await manager.findOneOrFail(ProductOption, {
      where: { id: optionId },
      relations: { choices: true },
      order: { choices: { id: 'ASC' } },
    });
    return ProductOptionResponseDto.fromEntity(option);
  }
}

function assertSelectionRules(dto: WriteOptionDto): void {
  if (dto.minSelections > dto.maxSelections) {
    throw new BadRequestException(
      'minSelections doit être inférieur ou égal à maxSelections',
    );
  }
  if (dto.minSelections > dto.choices.length) {
    throw new BadRequestException(
      'minSelections ne peut pas dépasser le nombre de choix',
    );
  }
}

function optionFields(dto: WriteOptionDto) {
  return {
    label: dto.label,
    description: dto.description ?? null,
    minSelections: dto.minSelections,
    maxSelections: dto.maxSelections,
  };
}

function choiceFields(choice: WriteOptionChoiceDto) {
  return {
    label: choice.label,
    priceDeltaCents: choice.priceDeltaCents ?? 0,
    isAvailable: choice.isAvailable ?? true,
  };
}
