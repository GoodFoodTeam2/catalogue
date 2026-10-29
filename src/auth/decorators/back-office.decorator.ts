import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RestaurantAccessGuard } from '../guards/restaurant-access.guard';
import { RolesGuard } from '../guards/roles.guard';
import { UserRole } from '../user-role.enum';
import { Roles } from './roles.decorator';

export const BackOffice = () =>
  applyDecorators(
    UseGuards(JwtAuthGuard, RolesGuard),
    Roles(UserRole.ADMIN, UserRole.FRANCHISEE),
    ApiBearerAuth(),
  );

export const BackOfficeRestaurant = () =>
  applyDecorators(
    UseGuards(JwtAuthGuard, RolesGuard, RestaurantAccessGuard),
    Roles(UserRole.ADMIN, UserRole.FRANCHISEE),
    ApiBearerAuth(),
  );
