import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, QueryFailedError } from 'typeorm';
import { UserRole } from '../auth/user-role.enum';
import { CuisineType } from '../cuisine-types/entities/cuisine-type.entity';
import { City } from '../geography/entities/city.entity';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { Restaurant } from './entities/restaurant.entity';
import { RestaurantsManagementService } from './restaurants-management.service';

const RESTAURANT_ID = '01a181e3-0000-7000-8000-000000000001';
const CITY_ID = '01a181e3-0000-7000-8000-000000000002';
const admin = { id: 'admin', role: UserRole.ADMIN };
const franchisee = { id: 'owner', role: UserRole.FRANCHISEE };

const baseDto: CreateRestaurantDto = {
  name: 'Chez Test',
  cityId: CITY_ID,
  addressLine1: '1 rue du Test',
  postalCode: '31000',
  latitude: 43.6,
  longitude: 1.44,
  priceRange: 2,
};

function uniqueViolation(): QueryFailedError {
  return new QueryFailedError(
    'INSERT',
    [],
    Object.assign(new Error('doublon'), { code: '23505' }),
  );
}

describe('RestaurantsManagementService', () => {
  let service: RestaurantsManagementService;
  const findOne = jest.fn();
  const cityExists = jest.fn();
  const findCuisineTypes = jest.fn();
  const transaction = jest.fn();

  beforeEach(async () => {
    jest.resetAllMocks();
    cityExists.mockResolvedValue(true);
    findCuisineTypes.mockResolvedValue([]);
    transaction.mockResolvedValue(RESTAURANT_ID);

    const moduleRef = await Test.createTestingModule({
      providers: [
        RestaurantsManagementService,
        { provide: DataSource, useValue: { transaction } },
        { provide: getRepositoryToken(Restaurant), useValue: { findOne } },
        {
          provide: getRepositoryToken(City),
          useValue: { existsBy: cityExists },
        },
        {
          provide: getRepositoryToken(CuisineType),
          useValue: { findBy: findCuisineTypes },
        },
      ],
    }).compile();

    service = moduleRef.get(RestaurantsManagementService);
  });

  describe('create', () => {
    it('refuse un nom dont on ne peut pas déduire de slug', async () => {
      await expect(service.create({ ...baseDto, name: '***' })).rejects.toThrow(
        BadRequestException,
      );
      expect(transaction).not.toHaveBeenCalled();
    });

    it('refuse une ville inconnue', async () => {
      cityExists.mockResolvedValue(false);

      await expect(service.create(baseDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(transaction).not.toHaveBeenCalled();
    });

    it('refuse un type de cuisine inconnu en le nommant', async () => {
      const knownId = '01a181e3-0000-7000-8000-0000000000aa';
      const unknownId = '01a181e3-0000-7000-8000-0000000000bb';
      findCuisineTypes.mockResolvedValue([{ id: knownId }]);

      await expect(
        service.create({ ...baseDto, cuisineTypeIds: [knownId, unknownId] }),
      ).rejects.toThrow(unknownId);
    });

    it('refuse un créneau qui finit avant son début', async () => {
      await expect(
        service.create({
          ...baseDto,
          openingHours: [{ dayOfWeek: 1, opensAt: '14:00', closesAt: '11:00' }],
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('refuse un créneau d’une durée nulle', async () => {
      await expect(
        service.create({
          ...baseDto,
          openingHours: [{ dayOfWeek: 1, opensAt: '11:00', closesAt: '11:00' }],
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('refuse des créneaux qui se chevauchent le même jour', async () => {
      await expect(
        service.create({
          ...baseDto,
          openingHours: [
            { dayOfWeek: 1, opensAt: '18:00', closesAt: '22:00' },
            { dayOfWeek: 1, opensAt: '11:00', closesAt: '18:30' },
          ],
        }),
      ).rejects.toThrow(/se chevauchent/);
    });

    it('accepte des créneaux jointifs ou de jours différents', async () => {
      findOne.mockResolvedValue(null);

      await expect(
        service.create({
          ...baseDto,
          openingHours: [
            { dayOfWeek: 1, opensAt: '11:00', closesAt: '15:00' },
            { dayOfWeek: 1, opensAt: '15:00', closesAt: '22:00' },
            { dayOfWeek: 2, opensAt: '11:00', closesAt: '22:00' },
          ],
        }),
      ).rejects.toThrow(NotFoundException);
      expect(transaction).toHaveBeenCalledTimes(1);
    });

    it('traduit un slug déjà pris en 409', async () => {
      transaction.mockRejectedValue(uniqueViolation());

      await expect(service.create(baseDto)).rejects.toThrow(ConflictException);
    });

    it('laisse remonter les autres erreurs de la base', async () => {
      const failure = new Error('connexion perdue');
      transaction.mockRejectedValue(failure);

      await expect(service.create(baseDto)).rejects.toBe(failure);
    });
  });

  describe('update', () => {
    it.each([
      [{ slug: 'autre' }],
      [{ ownerUserId: null }],
      [{ isActive: false }],
    ])('refuse %j à un franchisé', async (dto) => {
      await expect(
        service.update(franchisee, RESTAURANT_ID, dto),
      ).rejects.toThrow(ForbiddenException);
      expect(findOne).not.toHaveBeenCalled();
    });

    it('lève une 404 si le restaurant a disparu', async () => {
      findOne.mockResolvedValue(null);

      await expect(
        service.update(admin, RESTAURANT_ID, { name: 'Nouveau' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('refuse une ville inconnue', async () => {
      findOne.mockResolvedValue(new Restaurant());
      cityExists.mockResolvedValue(false);

      await expect(
        service.update(franchisee, RESTAURANT_ID, { cityId: CITY_ID }),
      ).rejects.toThrow(BadRequestException);
      expect(transaction).not.toHaveBeenCalled();
    });

    it('traduit un slug déjà pris en 409', async () => {
      findOne.mockResolvedValue(Object.assign(new Restaurant(), { slug: 'a' }));
      transaction.mockRejectedValue(uniqueViolation());

      await expect(
        service.update(admin, RESTAURANT_ID, { slug: 'b' }),
      ).rejects.toThrow(ConflictException);
    });
  });
});
