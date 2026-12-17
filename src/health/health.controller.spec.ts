import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

function controllerWith(report: Awaited<ReturnType<HealthService['check']>>) {
  const service = { check: jest.fn().mockResolvedValue(report) };
  return new HealthController(service as unknown as HealthService);
}

describe('HealthController', () => {
  it('renvoie l’état quand la base répond', async () => {
    await expect(
      controllerWith({ status: 'up', database: 'up' }).check(),
    ).resolves.toEqual({ status: 'up', database: 'up' });
  });

  it('répond 503 quand la base est injoignable', async () => {
    await expect(
      controllerWith({ status: 'down', database: 'down' }).check(),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
