import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS'u etkinleştir
  app.enableCors();

  // Global validation pipe - DTO validasyonu için
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // DTO'da tanımlı olmayan alanları otomatik sil
      forbidNonWhitelisted: true, // Tanımlı olmayan alan varsa hata ver
      transform: true, // Otomatik tip dönüşümü
    }),
  );

  // API prefix (opsiyonel - /api/locations gibi)
  // app.setGlobalPrefix('api');

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`📍 Endpoints:`);
  console.log(`   POST /locations - Konum gönder`);
  console.log(`   GET  /logs      - Logları listele`);
  console.log(`   POST /areas     - Yeni alan ekle`);
  console.log(`   GET  /areas     - Alanları listele`);
}

bootstrap();
