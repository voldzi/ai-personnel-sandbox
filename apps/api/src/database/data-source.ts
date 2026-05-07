import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import { ENTITIES } from './entities';

export function createDataSourceOptions(): DataSourceOptions {
  return {
    type: 'postgres',
    url: process.env.DATABASE_URL ?? 'postgres://sandbox:sandbox@localhost:5432/personnel_sandbox',
    entities: ENTITIES,
    synchronize: true,
    logging: process.env.TYPEORM_LOGGING === 'true'
  };
}

export const AppDataSource = new DataSource(createDataSourceOptions());
