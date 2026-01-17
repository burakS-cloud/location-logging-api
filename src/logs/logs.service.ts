import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LogsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Tüm logları listeler
   * Filtreleme opsiyonları: userId, areaId
   */
  async findAll(userId?: string, areaId?: string) {
    const where: Prisma.LocationLogWhereInput = {};

    if (userId) {
      where.userId = userId;
    }

    if (areaId) {
      where.areaId = areaId;
    }

    return await this.prisma.locationLog.findMany({
      where,
      include: {
        area: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { enteredAt: 'desc' },
    });
  }
}
