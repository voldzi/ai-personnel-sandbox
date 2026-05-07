import { AppDataSource } from './database/data-source';
import { seedDatabase } from './seed/generator';

async function main(): Promise<void> {
  await AppDataSource.initialize();
  await seedDatabase(AppDataSource, {
    reset: true,
    seed: Number(process.env.SEED_VALUE ?? 20260507),
    log: (message) => console.log(`[seed] ${message}`)
  });
  await AppDataSource.destroy();
}

main().catch(async (error) => {
  console.error(error);
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }
  process.exit(1);
});
