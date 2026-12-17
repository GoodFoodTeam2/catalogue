import { INestApplication, Logger } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { createTestApp } from './utils/create-test-app';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('journalise la requête avec l’identifiant posé par Kong', async () => {
    const log = jest.spyOn(Logger.prototype, 'log');

    await request(app.getHttpServer())
      .get('/v1/restaurants/smash-capitole')
      .set('X-Kong-Request-Id', 'e2e-kong-request-1')
      .expect(200);

    expect(log).toHaveBeenCalledWith(
      expect.stringMatching(
        /^GET \/v1\/restaurants\/smash-capitole 200 .*request_id=e2e-kong-request-1$/,
      ),
    );
    log.mockRestore();
  });
});
