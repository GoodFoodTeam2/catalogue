import { DataSource } from 'typeorm';
import { DATABASE_PING_TIMEOUT_MS, HealthService } from './health.service';

function dataSourceWith(query: () => Promise<unknown>, isInitialized = true) {
  return { isInitialized, query } as unknown as DataSource;
}

describe('HealthService', () => {
  afterEach(() => jest.useRealTimers());

  it('est en bonne santé si la base répond', async () => {
    const query = jest.fn().mockResolvedValue([{ '?column?': 1 }]);

    await expect(
      new HealthService(dataSourceWith(query)).check(),
    ).resolves.toEqual({ status: 'up', database: 'up' });
    expect(query).toHaveBeenCalledWith('SELECT 1');
  });

  it('est indisponible si la connexion n’est pas initialisée', async () => {
    const query = jest.fn();

    await expect(
      new HealthService(dataSourceWith(query, false)).check(),
    ).resolves.toEqual({ status: 'down', database: 'down' });
    expect(query).not.toHaveBeenCalled();
  });

  it('est indisponible si la requête échoue', async () => {
    const query = jest.fn().mockRejectedValue(new Error('ECONNREFUSED'));

    await expect(
      new HealthService(dataSourceWith(query)).check(),
    ).resolves.toEqual({ status: 'down', database: 'down' });
  });

  it('est indisponible si la base ne répond pas à temps', async () => {
    jest.useFakeTimers();
    const query = jest.fn(() => new Promise<never>(() => undefined));

    const report = new HealthService(dataSourceWith(query)).check();
    await jest.advanceTimersByTimeAsync(DATABASE_PING_TIMEOUT_MS);

    await expect(report).resolves.toEqual({ status: 'down', database: 'down' });
  });
});
