import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // All routes will start with /api/v1
  app.setGlobalPrefix('api/v1');

  // Automatically validate incoming DTOs and strip unknown fields
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Enable CORS so your React/Next frontend can talk to this backend later
  app.enableCors();

  const port = process.env.PORT ?? 8080;
  await app.listen(port);
  console.log(`Re Market Web API running on http://localhost:${port}/api/v1`);
}
bootstrap();