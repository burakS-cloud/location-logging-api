import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Test, TestingModule } from '@nestjs/testing';
import { Area } from '@prisma/client';
import { Cache } from 'cache-manager';
import { PrismaService } from '../prisma/prisma.service';
import { AreasService } from './areas.service';
import { CreateAreaDto } from './dto/create-area.dto';

describe('AreasService', () => {
  let service: AreasService;
  let prismaService: jest.Mocked<PrismaService>;
  let cacheManager: jest.Mocked<Cache>;

  const mockArea: Area = {
    id: 'area-uuid-123',
    name: 'Taksim Meydanı',
    latitude: 41.0369,
    longitude: 28.985,
    radius: 500,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  beforeEach(async () => {
    const mockPrismaService = {
      area: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
      },
    };

    const mockCacheManager = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AreasService,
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

    service = module.get<AreasService>(AreasService);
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

  describe('create', () => {
    it('should create a new area and invalidate cache', async () => {
      const createAreaDto: CreateAreaDto = {
        name: 'Taksim Meydanı',
        latitude: 41.0369,
        longitude: 28.985,
        radius: 500,
      };

      (prismaService.area.create as jest.Mock).mockResolvedValue(mockArea);

      const result = await service.create(createAreaDto);

      expect(prismaService.area.create).toHaveBeenCalledWith({
        data: createAreaDto,
      });
      expect(cacheManager.del).toHaveBeenCalledWith('all_areas');
      expect(result).toEqual(mockArea);
    });

    it('should invalidate cache even after successful creation', async () => {
      const createAreaDto: CreateAreaDto = {
        name: 'New Area',
        latitude: 40.0,
        longitude: 28.0,
        radius: 100,
      };

      (prismaService.area.create as jest.Mock).mockResolvedValue({
        ...mockArea,
        name: 'New Area',
      });

      await service.create(createAreaDto);

      expect(cacheManager.del).toHaveBeenCalledTimes(1);
      expect(cacheManager.del).toHaveBeenCalledWith('all_areas');
    });

    it('should handle database errors', async () => {
      const createAreaDto: CreateAreaDto = {
        name: 'Error Area',
        latitude: 41.0,
        longitude: 29.0,
        radius: 100,
      };

      (prismaService.area.create as jest.Mock).mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(service.create(createAreaDto)).rejects.toThrow(
        'Database connection failed',
      );
    });

    it('should create area with minimum radius', async () => {
      const createAreaDto: CreateAreaDto = {
        name: 'Tiny Area',
        latitude: 41.0,
        longitude: 29.0,
        radius: 1, // Minimum radius
      };

      const expectedArea = { ...mockArea, radius: 1 };
      (prismaService.area.create as jest.Mock).mockResolvedValue(expectedArea);

      const result = await service.create(createAreaDto);

      expect(result.radius).toBe(1);
    });

    it('should create area with extreme coordinates', async () => {
      const createAreaDto: CreateAreaDto = {
        name: 'North Pole Base',
        latitude: 90,
        longitude: 0,
        radius: 1000,
      };

      const expectedArea = { ...mockArea, ...createAreaDto };
      (prismaService.area.create as jest.Mock).mockResolvedValue(expectedArea);

      const result = await service.create(createAreaDto);

      expect(result.latitude).toBe(90);
    });
  });

  describe('findAll', () => {
    it('should return all areas ordered by createdAt desc', async () => {
      const mockAreas: Area[] = [
        { ...mockArea, id: 'area-1', name: 'Area 1' },
        { ...mockArea, id: 'area-2', name: 'Area 2' },
        { ...mockArea, id: 'area-3', name: 'Area 3' },
      ];

      (prismaService.area.findMany as jest.Mock).mockResolvedValue(mockAreas);

      const result = await service.findAll();

      expect(prismaService.area.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toHaveLength(3);
      expect(result).toEqual(mockAreas);
    });

    it('should return empty array when no areas exist', async () => {
      (prismaService.area.findMany as jest.Mock).mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toHaveLength(0);
      expect(result).toEqual([]);
    });

    it('should handle database errors in findAll', async () => {
      (prismaService.area.findMany as jest.Mock).mockRejectedValue(
        new Error('Query failed'),
      );

      await expect(service.findAll()).rejects.toThrow('Query failed');
    });
  });

  describe('findOne', () => {
    it('should return area by id', async () => {
      (prismaService.area.findUnique as jest.Mock).mockResolvedValue(mockArea);

      const result = await service.findOne('area-uuid-123');

      expect(prismaService.area.findUnique).toHaveBeenCalledWith({
        where: { id: 'area-uuid-123' },
      });
      expect(result).toEqual(mockArea);
    });

    it('should return null when area not found', async () => {
      (prismaService.area.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await service.findOne('non-existent-id');

      expect(result).toBeNull();
    });

    it('should handle invalid uuid format', async () => {
      (prismaService.area.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await service.findOne('invalid-uuid');

      expect(result).toBeNull();
    });
  });
});
