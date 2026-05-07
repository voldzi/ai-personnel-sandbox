import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Capability, CapabilityRisk, Employee } from '../database/entities';
import { seedDatabase } from './generator';

@Injectable()
export class AutoSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AutoSeedService.name);

  constructor(private readonly dataSource: DataSource) {}

  async onApplicationBootstrap(): Promise<void> {
    if (process.env.AUTO_SEED_ON_EMPTY === 'false') {
      return;
    }

    const employeeCount = await this.dataSource.getRepository(Employee).count();
    const capabilityCount = await this.dataSource.getRepository(Capability).count();
    const capabilityRiskCount = await this.dataSource.getRepository(CapabilityRisk).count();
    if (employeeCount === 10_000 && capabilityCount > 0 && capabilityRiskCount > 0) {
      return;
    }

    this.logger.log('Database is empty or missing wow-demo capability data, creating deterministic synthetic demo data.');
    await seedDatabase(this.dataSource, {
      reset: true,
      seed: Number(process.env.SEED_VALUE ?? 20260507),
      log: (message) => this.logger.log(message)
    });
  }
}
