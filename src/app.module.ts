import KeyvRedis from '@keyv/redis';
import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import Keyv from 'keyv';
import { AreasModule } from './areas/areas.module';
import { LocationsModule } from './locations/locations.module';
import { LogsModule } from './logs/logs.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    // Redis Cache (keyv + @keyv/redis)
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: () => {
        const redisHost = process.env.REDIS_HOST || 'localhost';
        const redisPort = process.env.REDIS_PORT || '6379';
        const redisUrl = `redis://${redisHost}:${redisPort}`;

        console.log('🔴 Redis Cache:', redisUrl);

        const keyvRedis = new KeyvRedis(redisUrl);
        const keyv = new Keyv({ store: keyvRedis });

        return {
          stores: [keyv],
          ttl: 60000, // 60 saniye (ms)
        };
      },
    }),
    PrismaModule,
    AreasModule,
    LocationsModule,
    LogsModule,
  ],
})
export class AppModule {}
