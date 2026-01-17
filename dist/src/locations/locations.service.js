"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocationsService = void 0;
const cache_manager_1 = require("@nestjs/cache-manager");
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const AREAS_CACHE_KEY = 'all_areas';
const AREAS_CACHE_TTL = 60000;
let LocationsService = class LocationsService {
    constructor(prisma, cacheManager) {
        this.prisma = prisma;
        this.cacheManager = cacheManager;
    }
    async processLocation(createLocationDto) {
        const { userId, latitude, longitude } = createLocationDto;
        const areas = await this.getCachedAreas();
        const enteredAreas = [];
        for (const area of areas) {
            const distance = this.calculateDistance(latitude, longitude, area.latitude, area.longitude);
            if (distance <= area.radius) {
                enteredAreas.push(area);
            }
        }
        const logs = [];
        for (const area of enteredAreas) {
            const recentLog = await this.prisma.locationLog.findFirst({
                where: {
                    userId,
                    areaId: area.id,
                    enteredAt: {
                        gte: new Date(Date.now() - 60 * 1000),
                    },
                },
            });
            if (!recentLog) {
                const log = await this.prisma.locationLog.create({
                    data: {
                        userId,
                        areaId: area.id,
                    },
                    include: {
                        area: true,
                    },
                });
                logs.push(log);
            }
        }
        return {
            location: { latitude, longitude },
            enteredAreas: enteredAreas.map((a) => ({
                id: a.id,
                name: a.name,
            })),
            newLogs: logs.length,
            message: enteredAreas.length > 0
                ? `Kullanıcı ${enteredAreas.length} alana girdi`
                : 'Kullanıcı hiçbir alanın içinde değil',
        };
    }
    async getCachedAreas() {
        try {
            const cachedAreas = await this.cacheManager.get(AREAS_CACHE_KEY);
            if (cachedAreas) {
                console.log('✅ CACHE HIT - Areas from Redis');
                return cachedAreas;
            }
            console.log('❌ CACHE MISS - Fetching from DB');
            const areas = await this.prisma.area.findMany();
            await this.cacheManager.set(AREAS_CACHE_KEY, areas, AREAS_CACHE_TTL);
            console.log('💾 CACHE SET - Areas saved to Redis');
            return areas;
        }
        catch (error) {
            console.error('🔴 CACHE ERROR:', error);
            return await this.prisma.area.findMany();
        }
    }
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371000;
        const φ1 = (lat1 * Math.PI) / 180;
        const φ2 = (lat2 * Math.PI) / 180;
        const Δφ = ((lat2 - lat1) * Math.PI) / 180;
        const Δλ = ((lon2 - lon1) * Math.PI) / 180;
        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
};
exports.LocationsService = LocationsService;
exports.LocationsService = LocationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, Object])
], LocationsService);
//# sourceMappingURL=locations.service.js.map