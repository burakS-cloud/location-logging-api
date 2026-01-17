import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { Area } from '@prisma/client';
import { Cache } from 'cache-manager';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAreaDto } from './dto/create-area.dto';

const AREAS_CACHE_KEY = 'all_areas';

@Injectable()
export class AreasService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  /**
   * Yeni bir alan oluşturur
   * Cache'i de invalidate eder
   */
  async create(createAreaDto: CreateAreaDto): Promise<Area> {
    const area = await this.prisma.area.create({
      data: createAreaDto,
    });

    // Cache'i invalidate et (yeni alan eklendi)
    await this.cacheManager.del(AREAS_CACHE_KEY);

    return area;
  }

  /**
   * Tüm alanları listeler
   */
  async findAll(): Promise<Area[]> {
    return await this.prisma.area.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * ID'ye göre alan bulur
   */
  async findOne(id: string): Promise<Area | null> {
    return await this.prisma.area.findUnique({
      where: { id },
    });
  }
}
