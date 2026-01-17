import { Area } from '@prisma/client';
import { Cache } from 'cache-manager';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAreaDto } from './dto/create-area.dto';
export declare class AreasService {
    private prisma;
    private cacheManager;
    constructor(prisma: PrismaService, cacheManager: Cache);
    create(createAreaDto: CreateAreaDto): Promise<Area>;
    findAll(): Promise<Area[]>;
    findOne(id: string): Promise<Area | null>;
}
