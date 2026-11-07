import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MigrationService } from './migration/migration.service';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads',
  });

  app.enableCors({
    origin: 'http://localhost:8080',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // The JEB API was only reachable during the Epitech project.
  // Without a key the app starts on its local database (see demo/seed.sql).
  if (process.env.JEB_API_KEY) {
    try {
      await app.get(MigrationService).migrateAll();
    } catch (err) {
      console.warn('JEB API migration skipped:', (err as Error).message);
    }
  }

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
