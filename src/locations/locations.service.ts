import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { Area, LocationLog, Prisma } from '@prisma/client';
import { Cache } from 'cache-manager';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLocationDto } from './dto/create-location.dto';

const AREAS_CACHE_KEY = 'all_areas';
const AREAS_CACHE_TTL = 60000; // 60 saniye

@Injectable()
export class LocationsService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  /**
   * Kullanıcının konumunu alır ve geofence kontrolü yapar
   * Eğer kullanıcı bir alanın içindeyse, log kaydeder
   */
  async processLocation(createLocationDto: CreateLocationDto) {
    const { userId, latitude, longitude } = createLocationDto;

    // Cache'den alanları al (yoksa DB'den çek ve cache'le)
    const areas = await this.getCachedAreas();

    // Kullanıcının hangi alanlara girdiğini bul
    const enteredAreas: Area[] = [];

    for (const area of areas) {
      const distance = this.calculateDistance(
        latitude,
        longitude,
        area.latitude,
        area.longitude,
      );

      // Mesafe, yarıçaptan küçükse kullanıcı alanın içinde
      if (distance <= area.radius) {
        enteredAreas.push(area);
      }
    }

    // Girilen her alan için log oluştur
    const logs: (LocationLog & { area: Area })[] = [];
    for (const area of enteredAreas) {
      // Aynı kullanıcı için aynı alana son 1 dakika içinde giriş yapılmış mı kontrol et
      // (Sürekli log oluşturulmasını engellemek için)
      const recentLog = await this.prisma.locationLog.findFirst({
        where: {
          userId,
          areaId: area.id,
          enteredAt: {
            gte: new Date(Date.now() - 60 * 1000), // Son 1 dakika
          },
        },
      });

      // Son 1 dakika içinde giriş yapılmamışsa yeni log oluştur
      if (!recentLog) {
        try {
          const log = await this.prisma.locationLog.create({
            data: {
              userId,
              areaId: area.id,
            },
            include: {
              area: true, // Alan bilgisini de dahil et
            },
          });
          logs.push(log);
        } catch (error) {
          // Race condition: Başka bir request zaten log oluşturmuş olabilir
          // Unique constraint violation (P2002) ise ignore et
          if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002'
          ) {
            console.log(
              `⚠️ Duplicate log prevented by DB constraint: userId=${userId}, areaId=${area.id}`,
            );
            // Başka bir request zaten log oluşturdu, devam et
          } else {
            throw error; // Başka bir hata ise fırlat
          }
        }
      }
    }

    return {
      location: { latitude, longitude },
      enteredAreas: enteredAreas.map((a) => ({
        id: a.id,
        name: a.name,
      })),
      newLogs: logs.length,
      message:
        enteredAreas.length > 0
          ? `Kullanıcı ${enteredAreas.length} alana girdi`
          : 'Kullanıcı hiçbir alanın içinde değil',
    };
  }

  /**
   * Alanları cache'den al, yoksa DB'den çek ve cache'le
   */
  private async getCachedAreas(): Promise<Area[]> {
    try {
      // Önce cache'i kontrol et
      const cachedAreas = await this.cacheManager.get<Area[]>(AREAS_CACHE_KEY);

      if (cachedAreas) {
        console.log('✅ CACHE HIT - Areas from Redis');
        return cachedAreas;
      }

      console.log('❌ CACHE MISS - Fetching from DB');

      // Cache'de yoksa DB'den çek
      const areas = await this.prisma.area.findMany();

      // Cache'e kaydet
      await this.cacheManager.set(AREAS_CACHE_KEY, areas, AREAS_CACHE_TTL);
      console.log('💾 CACHE SET - Areas saved to Redis');

      return areas;
    } catch (error) {
      console.error('🔴 CACHE ERROR:', error);
      // Cache hatası olursa DB'den çek
      return await this.prisma.area.findMany();
    }
  }

  /**
   * Haversine formülü ile iki nokta arasındaki mesafeyi hesaplar
   * @returns Mesafe (metre cinsinden)
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371000; // Dünya'nın yarıçapı (metre)

    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Mesafe (metre)
  }
}
