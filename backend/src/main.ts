import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MigrationService } from './migration/migration.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:8080',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  console.log('Starting data migration...');
  const migrationService = app.get(MigrationService);
  await migrationService.migrateAll();
  console.log('Data migration completed.');

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
