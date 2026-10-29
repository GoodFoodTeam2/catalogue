import {
  BadRequestException,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Restaurant } from '../../restaurants/entities/restaurant.entity';
import { AuthenticatedUser, UserRole } from '../user-role.enum';
import { RestaurantAccessGuard } from './restaurant-access.guard';

const RESTAURANT_ID = '01a181e3-dd36-735f-8c45-f1c0669670fe';
const OWNER_ID = '01a181e3-dd40-7f7a-b7c4-3a8f6a2b5b04';
const OTHER_USER_ID = '01a181e3-dd41-7a24-b712-d0d74a73fa8a';

function contextFor(
  user: AuthenticatedUser | undefined,
  restaurantId = RESTAURANT_ID,
): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ user, params: { restaurantId } }),
    }),
  } as unknown as ExecutionContext;
}

describe('RestaurantAccessGuard', () => {
  const findOne = jest.fn();
  const guard = new RestaurantAccessGuard({
    findOne,
  } as unknown as Repository<Restaurant>);

  beforeEach(() => {
    findOne.mockReset();
    findOne.mockResolvedValue({ id: RESTAURANT_ID, ownerUserId: OWNER_ID });
  });

  it('laisse le franchisé propriétaire gérer son restaurant', async () => {
    await expect(
      guard.canActivate(
        contextFor({ id: OWNER_ID, role: UserRole.FRANCHISEE }),
      ),
    ).resolves.toBe(true);
  });

  it('laisse un administrateur gérer n’importe quel restaurant', async () => {
    await expect(
      guard.canActivate(
        contextFor({ id: OTHER_USER_ID, role: UserRole.ADMIN }),
      ),
    ).resolves.toBe(true);
  });

  it('refuse un franchisé sur le restaurant d’un autre', async () => {
    await expect(
      guard.canActivate(
        contextFor({ id: OTHER_USER_ID, role: UserRole.FRANCHISEE }),
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('renvoie 404 pour un restaurant inexistant', async () => {
    findOne.mockResolvedValue(null);

    await expect(
      guard.canActivate(contextFor({ id: OWNER_ID, role: UserRole.ADMIN })),
    ).rejects.toThrow(NotFoundException);
  });

  it('renvoie 400 si restaurantId n’est pas un UUID', async () => {
    await expect(
      guard.canActivate(
        contextFor({ id: OWNER_ID, role: UserRole.ADMIN }, 'smash-capitole'),
      ),
    ).rejects.toThrow(BadRequestException);
    expect(findOne).not.toHaveBeenCalled();
  });
});
