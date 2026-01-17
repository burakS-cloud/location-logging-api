import { Cache } from 'cache-manager';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLocationDto } from './dto/create-location.dto';
export declare class LocationsService {
    private prisma;
    private cacheManager;
    constructor(prisma: PrismaService, cacheManager: Cache);
    processLocation(createLocationDto: CreateLocationDto): Promise<{
        location: {
            latitude: number;
            longitude: number;
        };
        enteredAreas: {
            id: string;
            name: string;
        }[];
        newLogs: number;
        message: string;
    }>;
    private getCachedAreas;
    private calculateDistance;
}
