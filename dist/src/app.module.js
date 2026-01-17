"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const redis_1 = require("@keyv/redis");
const cache_manager_1 = require("@nestjs/cache-manager");
const common_1 = require("@nestjs/common");
const keyv_1 = require("keyv");
const areas_module_1 = require("./areas/areas.module");
const locations_module_1 = require("./locations/locations.module");
const logs_module_1 = require("./logs/logs.module");
const prisma_module_1 = require("./prisma/prisma.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            cache_manager_1.CacheModule.registerAsync({
                isGlobal: true,
                useFactory: () => {
                    const redisHost = process.env.REDIS_HOST || 'localhost';
                    const redisPort = process.env.REDIS_PORT || '6379';
                    const redisUrl = `redis://${redisHost}:${redisPort}`;
                    console.log('🔴 Redis Cache:', redisUrl);
                    const keyvRedis = new redis_1.default(redisUrl);
                    const keyv = new keyv_1.default({ store: keyvRedis });
                    return {
                        stores: [keyv],
                        ttl: 60000,
                    };
                },
            }),
            prisma_module_1.PrismaModule,
            areas_module_1.AreasModule,
            locations_module_1.LocationsModule,
            logs_module_1.LogsModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map