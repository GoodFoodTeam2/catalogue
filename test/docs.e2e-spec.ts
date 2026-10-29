import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { setupSwagger } from '../src/swagger';
import { createTestApp } from './utils/create-test-app';

describe('Documentation OpenAPI (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp((testApp) => setupSwagger(testApp));
  });

  afterAll(async () => {
    await app.close();
  });

  it('sert l’interface Swagger sur /docs', () => {
    return request(app.getHttpServer()).get('/docs').expect(200);
  });

  it('décrit les routes de consultation et du back-office', async () => {
    const response = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);
    const document = response.body as { paths: Record<string, unknown> };

    const paths = Object.keys(document.paths);

    expect(paths).toEqual(
      expect.arrayContaining([
        '/v1/restaurants/{idOrSlug}',
        '/v1/restaurants/{idOrSlug}/products',
        '/v1/restaurants/{idOrSlug}/products/{productId}',
        '/v1/back-office/restaurants',
        '/v1/back-office/restaurants/{restaurantId}/categories',
        '/v1/back-office/restaurants/{restaurantId}/categories/{categoryId}',
      ]),
    );
    expect(paths.every((path) => path.startsWith('/v1/'))).toBe(true);
  });
});
