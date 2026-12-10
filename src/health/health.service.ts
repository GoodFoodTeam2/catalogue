import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

/** Délai maximal de la requête de test : Kong et l'orchestrateur attendent une réponse rapide. */
export const DATABASE_PING_TIMEOUT_MS = 2000;

export type DependencyStatus = 'up' | 'down';

export interface HealthReport {
  status: DependencyStatus;
  database: DependencyStatus;
}

/**
 * État du service pour Kong (santé active, SCRUM-126) et l'orchestrateur : le Catalogue ne
 * dépend que de sa base PostgreSQL.
 */
@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async check(): Promise<HealthReport> {
    const database = (await this.pingDatabase()) ? 'up' : 'down';
    return { status: database, database };
  }

  private async pingDatabase(): Promise<boolean> {
    if (!this.dataSource.isInitialized) {
      return false;
    }

    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(
        () =>
          reject(new Error(`délai de ${DATABASE_PING_TIMEOUT_MS} ms dépassé`)),
        DATABASE_PING_TIMEOUT_MS,
      );
    });
    try {
      await Promise.race([this.dataSource.query('SELECT 1'), timeout]);
      return true;
    } catch (error) {
      this.logger.warn(
        `Base de données injoignable : ${(error as Error).message}`,
      );
      return false;
    } finally {
      clearTimeout(timer);
    }
  }
}
