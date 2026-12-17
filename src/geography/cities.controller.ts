import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CityResponseDto } from './dto/city-response.dto';
import { City } from './entities/city.entity';

@ApiTags('Référentiels')
@Controller({ path: 'cities', version: '1' })
export class CitiesController {
  constructor(
    @InjectRepository(City)
    private readonly cities: Repository<City>,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Villes avec leur pays, triées par nom' })
  async findAll(): Promise<CityResponseDto[]> {
    const cities = await this.cities.find({
      relations: { country: true },
      order: { name: 'ASC' },
    });
    return cities.map((city) => CityResponseDto.fromEntity(city));
  }
}
