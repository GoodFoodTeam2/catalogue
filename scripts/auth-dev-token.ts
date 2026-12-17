// DEV UNIQUEMENT : jeton au format du microservice Auth (HS256 signé avec JWT_SIGNING_KEY,
// iss / aud, rôle Client / Franchise / Admin, restaurant_id pour un franchisé), pour tester
// le back-office sans lancer l'Auth. Clé lue dans l'environnement ou dans le fichier .env.
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import {
  AUTH_ROLE_NAMES,
  DEFAULT_JWT_AUDIENCE,
  DEFAULT_JWT_ISSUER,
} from '../src/auth/auth-token';
import { UserRole } from '../src/auth/user-role.enum';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';

const ENV_FILE = join(__dirname, '..', '.env');

const { values } = parseArgs({
  options: {
    role: { type: 'string', default: UserRole.FRANCHISEE },
    restaurant: { type: 'string' },
    user: { type: 'string' },
    expires: { type: 'string', default: '8h' },
  },
});

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

if (existsSync(ENV_FILE)) {
  process.loadEnvFile(ENV_FILE);
}
const signingKey = process.env.JWT_SIGNING_KEY;
if (!signingKey) {
  fail(
    'JWT_SIGNING_KEY absente : copier dans .env la valeur du .env du dépôt auth.',
  );
}

const role = values.role as UserRole;
if (!Object.values(UserRole).includes(role)) {
  fail(`Rôle inconnu : ${role} (${Object.values(UserRole).join(', ')})`);
}

// Franchisé d'un restaurant du seed : son propriétaire (owner_user_id) et son restaurant,
// comme dans le jeton de l'Auth (claim restaurant_id, lu par la Commande et la Livraison).
let userId = values.user;
let restaurantId: string | undefined;
if (values.restaurant) {
  const restaurant = SEED_RESTAURANTS.find(
    (candidate) => candidate.slug === values.restaurant,
  );
  if (!restaurant) {
    fail(`Restaurant absent du seed : ${values.restaurant}`);
  }
  userId ??= restaurant.ownerUserId;
  restaurantId = role === UserRole.FRANCHISEE ? restaurant.id : undefined;
}
userId ??= randomUUID();

const token = new JwtService().sign(
  {
    sub: userId,
    role: AUTH_ROLE_NAMES[role],
    ...(restaurantId && { restaurant_id: restaurantId }),
  },
  {
    secret: signingKey,
    algorithm: 'HS256',
    issuer: process.env.JWT_ISSUER || DEFAULT_JWT_ISSUER,
    audience: process.env.JWT_AUDIENCE || DEFAULT_JWT_AUDIENCE,
    expiresIn: values.expires as `${number}h`,
  },
);

console.log(token);
