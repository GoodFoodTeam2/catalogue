// DEV UNIQUEMENT — PROVISOIRE : imite le jeton supposé du microservice Auth (RS256, claims sub et role).
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { UserRole } from '../src/auth/user-role.enum';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';

const PRIVATE_KEY_PATH = join(__dirname, '..', '.keys', 'auth-dev-private.pem');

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

if (!existsSync(PRIVATE_KEY_PATH)) {
  fail('Clé privée absente : lancer d’abord `npm run auth:dev-keys`.');
}

const role = values.role as UserRole;
if (!Object.values(UserRole).includes(role)) {
  fail(`Rôle inconnu : ${role} (${Object.values(UserRole).join(', ')})`);
}

let userId = values.user;
if (!userId && values.restaurant) {
  const restaurant = SEED_RESTAURANTS.find(
    (candidate) => candidate.slug === values.restaurant,
  );
  if (!restaurant) {
    fail(`Restaurant absent du seed : ${values.restaurant}`);
  }
  userId = restaurant.ownerUserId;
}
userId ??= randomUUID();

const token = new JwtService().sign(
  { sub: userId, role },
  {
    privateKey: readFileSync(PRIVATE_KEY_PATH, 'utf8'),
    algorithm: 'RS256',
    expiresIn: values.expires as `${number}h`,
  },
);

console.log(token);
