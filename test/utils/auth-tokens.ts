import { JwtService } from '@nestjs/jwt';
import {
  AUTH_ROLE_NAMES,
  DEFAULT_JWT_AUDIENCE,
  DEFAULT_JWT_ISSUER,
} from '../../src/auth/auth-token';
import { UserRole } from '../../src/auth/user-role.enum';

// useTestAuthKeys() doit être appelé avant createTestApp().
export const TEST_JWT_SIGNING_KEY =
  'cle-de-test-des-jetons-du-catalogue-32-caracteres';

const jwt = new JwtService();

export function useTestAuthKeys(): void {
  process.env.JWT_SIGNING_KEY = TEST_JWT_SIGNING_KEY;
}

/**
 * Jeton au format de l'Auth (HS256, `iss`, `aud`, rôle `Client` / `Franchise` / `Admin`).
 * Un rôle hors `UserRole` est écrit tel quel.
 */
export function signTestToken(
  payload: { sub: string; role: UserRole | string; exp?: number },
  secret = TEST_JWT_SIGNING_KEY,
): string {
  const { sub, exp } = payload;
  const roleName = AUTH_ROLE_NAMES[payload.role as UserRole] ?? payload.role;
  return jwt.sign(
    { sub, role: roleName, ...(exp && { exp }) },
    {
      secret,
      algorithm: 'HS256',
      issuer: DEFAULT_JWT_ISSUER,
      audience: DEFAULT_JWT_AUDIENCE,
      ...(exp ? {} : { expiresIn: '5m' }),
    },
  );
}

export function bearer(token: string): string {
  return `Bearer ${token}`;
}
