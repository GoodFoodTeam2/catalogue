import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Restaurant } from './entities/restaurant.entity';
import { RestaurantsService } from './restaurants.service';

describe('RestaurantsService', () => {
  let service: RestaurantsService;
  const findOne = jest.fn();

  beforeEach(async () => {
    findOne.mockReset();
    const moduleRef = await Test.createTestingModule({
      providers: [
        RestaurantsService,
        { provide: getRepositoryToken(Restaurant), useValue: { findOne } },
      ],
    }).compile();

    service = moduleRef.get(RestaurantsService);
  });

  it('recherche par identifiant quand le paramètre est un UUID', async () => {
    const restaurant = new Restaurant();
    findOne.mockResolvedValue(restaurant);

    await expect(
      service.findActiveByIdOrSlug('01a181e3-dd30-7db8-8a61-f34334033828'),
    ).resolves.toBe(restaurant);
    expect(findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: '01a181e3-dd30-7db8-8a61-f34334033828',
          isActive: true,
        },
      }),
    );
  });

  it('recherche par slug sinon', async () => {
    findOne.mockResolvedValue(new Restaurant());

    await service.findActiveByIdOrSlug('smash-capitole');

    expect(findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { slug: 'smash-capitole', isActive: true },
      }),
    );
  });

  it('lève une 404 si le restaurant est introuvable ou inactif', async () => {
    findOne.mockResolvedValue(null);

    await expect(service.findActiveByIdOrSlug('inconnu')).rejects.toThrow(
      NotFoundException,
    );
  });
});
