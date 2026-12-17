import { Controller, Get } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Repository } from 'typeorm';
import { CuisineTypeListItemResponseDto } from './dto/cuisine-type-list-response.dto';
import { CuisineType } from './entities/cuisine-type.entity';

@ApiTags('Référentiels')
@Controller({ path: 'cuisine-types', version: '1' })
export class CuisineTypesController {
  constructor(
    @InjectRepository(CuisineType)
    private readonly cuisineTypes: Repository<CuisineType>,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Types de cuisine, triés par nom' })
  async findAll(): Promise<CuisineTypeListItemResponseDto[]> {
    const cuisineTypes = await this.cuisineTypes.find({
      order: { name: 'ASC' },
    });
    return cuisineTypes.map((cuisineType) =>
      CuisineTypeListItemResponseDto.fromEntity(cuisineType),
    );
  }
}
