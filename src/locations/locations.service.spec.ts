import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Test, TestingModule } from '@nestjs/testing';
import { Area } from '@prisma/client';
import { Cache } from 'cache-manager';
import { PrismaService } from '../prisma/prisma.service';
import { LocationsService } from './locations.service';

describe('LocationsService', () => {
  let service: LocationsService;
  let prismaService: jest.Mocked<PrismaService>;
  let cacheManager: jest.Mocked<Cache>;

  // Test için örnek area verileri
  const mockAreas: Area[] = [
    {
      id: 'area-1',
      name: 'Taksim Meydanı',
      latitude: 41.0369,
      longitude: 28.985,
      radius: 500, // 500 metre yarıçap
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: 'area-2',
      name: 'Kadıköy İskelesi',
      latitude: 40.9906,
      longitude: 29.0236,
      radius: 300,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
  ];

  beforeEach(async () => {
    // Mock PrismaService
    const mockPrismaService = {
      area: {
        findMany: jest.fn(),
      },
      locationLog: {
        findFirst: jest.fn(),
        create: jest.fn(),
      },
    };

    // Mock CacheManager
    const mockCacheManager = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LocationsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: CACHE_MANAGER,
          useValue: mockCacheManager,
        },
      ],
    }).compile();

    service = module.get<LocationsService>(LocationsService);
    prismaService = module.get(PrismaService);
    cacheManager = module.get(CACHE_MANAGER);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });
  });

  describe('processLocation', () => {
    it('should return empty enteredAreas when user is not in any area', async () => {
      // Cache'den alanlar dönsün
      cacheManager.get.mockResolvedValue(mockAreas);

      // Kullanıcı hiçbir alanın içinde değil (uzak bir konum)
      const result = await service.processLocation({
        userId: 'user-1',
        latitude: 39.0, // Uzak bir konum
        longitude: 27.0,
      });

      expect(result.enteredAreas).toHaveLength(0);
      expect(result.newLogs).toBe(0);
      expect(result.message).toBe('Kullanıcı hiçbir alanın içinde değil');
    });

    it('should detect when user enters an area and create a log', async () => {
      // Cache'den alanlar dönsün
      cacheManager.get.mockResolvedValue(mockAreas);

      // Son 1 dakika içinde log yok
      (prismaService.locationLog.findFirst as jest.Mock).mockResolvedValue(
        null,
      );

      // Log oluşturma mock
      const mockLog = {
        id: 'log-1',
        userId: 'user-1',
        areaId: 'area-1',
        enteredAt: new Date(),
        area: mockAreas[0],
      };
      (prismaService.locationLog.create as jest.Mock).mockResolvedValue(
        mockLog,
      );

      // Kullanıcı Taksim'in tam merkezinde
      const result = await service.processLocation({
        userId: 'user-1',
        latitude: 41.0369,
        longitude: 28.985,
      });

      expect(result.enteredAreas).toHaveLength(1);
      expect(result.enteredAreas[0].name).toBe('Taksim Meydanı');
      expect(result.newLogs).toBe(1);
      expect(prismaService.locationLog.create).toHaveBeenCalledTimes(1);
    });

    it('should not create duplicate log within 1 minute', async () => {
      cacheManager.get.mockResolvedValue(mockAreas);

      // Son 1 dakika içinde log VAR
      const existingLog = {
        id: 'existing-log',
        userId: 'user-1',
        areaId: 'area-1',
        enteredAt: new Date(),
      };
      (prismaService.locationLog.findFirst as jest.Mock).mockResolvedValue(
        existingLog,
      );

      const result = await service.processLocation({
        userId: 'user-1',
        latitude: 41.0369,
        longitude: 28.985,
      });

      // Alan tespit edildi ama yeni log oluşturulmadı
      expect(result.enteredAreas).toHaveLength(1);
      expect(result.newLogs).toBe(0);
      expect(prismaService.locationLog.create).not.toHaveBeenCalled();
    });

    it('should detect multiple areas when user is in overlapping zones', async () => {
      // İki alanın üst üste geldiği bir senaryo
      const overlappingAreas: Area[] = [
        {
          id: 'area-1',
          name: 'Area 1',
          latitude: 41.0,
          longitude: 29.0,
          radius: 5000, // 5km - büyük alan
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'area-2',
          name: 'Area 2',
          latitude: 41.0,
          longitude: 29.0,
          radius: 3000, // 3km - küçük alan
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      cacheManager.get.mockResolvedValue(overlappingAreas);
      (prismaService.locationLog.findFirst as jest.Mock).mockResolvedValue(
        null,
      );
      (prismaService.locationLog.create as jest.Mock).mockImplementation(
        async (args) => ({
          id: `log-${Math.random()}`,
          ...args.data,
          enteredAt: new Date(),
          area: overlappingAreas.find((a) => a.id === args.data.areaId),
        }),
      );

      const result = await service.processLocation({
        userId: 'user-1',
        latitude: 41.0,
        longitude: 29.0,
      });

      expect(result.enteredAreas).toHaveLength(2);
      expect(result.newLogs).toBe(2);
      expect(prismaService.locationLog.create).toHaveBeenCalledTimes(2);
    });

    it('should use cached areas on cache hit', async () => {
      cacheManager.get.mockResolvedValue(mockAreas);

      await service.processLocation({
        userId: 'user-1',
        latitude: 39.0,
        longitude: 27.0,
      });

      expect(cacheManager.get).toHaveBeenCalledWith('all_areas');
      expect(prismaService.area.findMany).not.toHaveBeenCalled();
    });

    it('should fetch from DB and cache on cache miss', async () => {
      // Cache miss
      cacheManager.get.mockResolvedValue(null);
      (prismaService.area.findMany as jest.Mock).mockResolvedValue(mockAreas);

      await service.processLocation({
        userId: 'user-1',
        latitude: 39.0,
        longitude: 27.0,
      });

      expect(prismaService.area.findMany).toHaveBeenCalled();
      expect(cacheManager.set).toHaveBeenCalledWith(
        'all_areas',
        mockAreas,
        60000,
      );
    });

    it('should fallback to DB when cache throws error', async () => {
      // Cache error
      cacheManager.get.mockRejectedValue(new Error('Redis connection failed'));
      (prismaService.area.findMany as jest.Mock).mockResolvedValue(mockAreas);

      const result = await service.processLocation({
        userId: 'user-1',
        latitude: 39.0,
        longitude: 27.0,
      });

      expect(prismaService.area.findMany).toHaveBeenCalled();
      expect(result).toBeDefined();
    });
  });

  describe('calculateDistance (Haversine formula)', () => {
    it('should return 0 for same coordinates', async () => {
      cacheManager.get.mockResolvedValue([
        {
          id: 'area-1',
          name: 'Test Area',
          latitude: 41.0,
          longitude: 29.0,
          radius: 100,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]);
      (prismaService.locationLog.findFirst as jest.Mock).mockResolvedValue(
        null,
      );
      (prismaService.locationLog.create as jest.Mock).mockResolvedValue({
        id: 'log-1',
        userId: 'user-1',
        areaId: 'area-1',
        enteredAt: new Date(),
        area: {},
      });

      // Aynı koordinat - mesafe 0, yani alanın içinde
      const result = await service.processLocation({
        userId: 'user-1',
        latitude: 41.0,
        longitude: 29.0,
      });

      expect(result.enteredAreas).toHaveLength(1);
    });

    it('should correctly calculate distance - user outside radius', async () => {
      // 100 metre yarıçaplı alan
      const smallArea: Area[] = [
        {
          id: 'area-1',
          name: 'Small Area',
          latitude: 41.0,
          longitude: 29.0,
          radius: 100, // 100 metre
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      cacheManager.get.mockResolvedValue(smallArea);

      // Yaklaşık 1km uzaklıkta (0.01 derece ≈ 1.1km)
      const result = await service.processLocation({
        userId: 'user-1',
        latitude: 41.01,
        longitude: 29.0,
      });

      expect(result.enteredAreas).toHaveLength(0);
    });

    it('should correctly calculate distance - user at edge of radius', async () => {
      // 1000 metre yarıçaplı alan
      const area: Area[] = [
        {
          id: 'area-1',
          name: 'Test Area',
          latitude: 41.0,
          longitude: 29.0,
          radius: 1500, // 1.5km yarıçap
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      cacheManager.get.mockResolvedValue(area);
      (prismaService.locationLog.findFirst as jest.Mock).mockResolvedValue(
        null,
      );
      (prismaService.locationLog.create as jest.Mock).mockResolvedValue({
        id: 'log-1',
        userId: 'user-1',
        areaId: 'area-1',
        enteredAt: new Date(),
        area: area[0],
      });

      // Yaklaşık 1.1km uzaklıkta - alanın içinde olmalı (1.5km yarıçap)
      const result = await service.processLocation({
        userId: 'user-1',
        latitude: 41.01,
        longitude: 29.0,
      });

      expect(result.enteredAreas).toHaveLength(1);
    });
  });

  describe('edge cases', () => {
    it('should handle empty areas list', async () => {
      cacheManager.get.mockResolvedValue([]);

      const result = await service.processLocation({
        userId: 'user-1',
        latitude: 41.0,
        longitude: 29.0,
      });

      expect(result.enteredAreas).toHaveLength(0);
      expect(result.message).toBe('Kullanıcı hiçbir alanın içinde değil');
    });

    it('should handle extreme coordinates (poles)', async () => {
      const polarArea: Area[] = [
        {
          id: 'area-1',
          name: 'North Pole Area',
          latitude: 90,
          longitude: 0,
          radius: 1000,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      cacheManager.get.mockResolvedValue(polarArea);

      const result = await service.processLocation({
        userId: 'user-1',
        latitude: 89.99,
        longitude: 0,
      });

      // Hesaplama hatası vermemeli
      expect(result).toBeDefined();
    });

    it('should handle negative coordinates', async () => {
      const southernArea: Area[] = [
        {
          id: 'area-1',
          name: 'Southern Area',
          latitude: -33.8688,
          longitude: 151.2093,
          radius: 500,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      cacheManager.get.mockResolvedValue(southernArea);
      (prismaService.locationLog.findFirst as jest.Mock).mockResolvedValue(
        null,
      );
      (prismaService.locationLog.create as jest.Mock).mockResolvedValue({
        id: 'log-1',
        userId: 'user-1',
        areaId: 'area-1',
        enteredAt: new Date(),
        area: southernArea[0],
      });

      const result = await service.processLocation({
        userId: 'user-1',
        latitude: -33.8688,
        longitude: 151.2093,
      });

      expect(result.enteredAreas).toHaveLength(1);
    });
  });
});
