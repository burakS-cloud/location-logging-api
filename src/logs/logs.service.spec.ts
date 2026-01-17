import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { LogsService } from './logs.service';

describe('LogsService', () => {
  let service: LogsService;
  let prismaService: jest.Mocked<PrismaService>;

  const mockLogs = [
    {
      id: 'log-1',
      userId: 'user-001',
      areaId: 'area-1',
      enteredAt: new Date('2024-01-15T10:00:00Z'),
      area: { id: 'area-1', name: 'Taksim Meydanı' },
    },
    {
      id: 'log-2',
      userId: 'user-001',
      areaId: 'area-2',
      enteredAt: new Date('2024-01-15T11:00:00Z'),
      area: { id: 'area-2', name: 'Kadıköy' },
    },
    {
      id: 'log-3',
      userId: 'user-002',
      areaId: 'area-1',
      enteredAt: new Date('2024-01-15T12:00:00Z'),
      area: { id: 'area-1', name: 'Taksim Meydanı' },
    },
  ];

  beforeEach(async () => {
    const mockPrismaService = {
      locationLog: {
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LogsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<LogsService>(LogsService);
    prismaService = module.get(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });
  });

  describe('findAll', () => {
    it('should return all logs when no filters provided', async () => {
      (prismaService.locationLog.findMany as jest.Mock).mockResolvedValue(
        mockLogs,
      );

      const result = await service.findAll();

      expect(prismaService.locationLog.findMany).toHaveBeenCalledWith({
        where: {},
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
      expect(result).toHaveLength(3);
      expect(result).toEqual(mockLogs);
    });

    it('should filter by userId when provided', async () => {
      const userLogs = mockLogs.filter((log) => log.userId === 'user-001');
      (prismaService.locationLog.findMany as jest.Mock).mockResolvedValue(
        userLogs,
      );

      const result = await service.findAll('user-001');

      expect(prismaService.locationLog.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-001' },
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
      expect(result).toHaveLength(2);
      expect(result.every((log) => log.userId === 'user-001')).toBe(true);
    });

    it('should filter by areaId when provided', async () => {
      const areaLogs = mockLogs.filter((log) => log.areaId === 'area-1');
      (prismaService.locationLog.findMany as jest.Mock).mockResolvedValue(
        areaLogs,
      );

      const result = await service.findAll(undefined, 'area-1');

      expect(prismaService.locationLog.findMany).toHaveBeenCalledWith({
        where: { areaId: 'area-1' },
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
      expect(result).toHaveLength(2);
      expect(result.every((log) => log.areaId === 'area-1')).toBe(true);
    });

    it('should filter by both userId and areaId when both provided', async () => {
      const filteredLogs = mockLogs.filter(
        (log) => log.userId === 'user-001' && log.areaId === 'area-1',
      );
      (prismaService.locationLog.findMany as jest.Mock).mockResolvedValue(
        filteredLogs,
      );

      const result = await service.findAll('user-001', 'area-1');

      expect(prismaService.locationLog.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user-001',
          areaId: 'area-1',
        },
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
      expect(result).toHaveLength(1);
    });

    it('should return empty array when no logs match filters', async () => {
      (prismaService.locationLog.findMany as jest.Mock).mockResolvedValue([]);

      const result = await service.findAll('non-existent-user');

      expect(result).toHaveLength(0);
      expect(result).toEqual([]);
    });

    it('should include area details in response', async () => {
      (prismaService.locationLog.findMany as jest.Mock).mockResolvedValue([
        mockLogs[0],
      ]);

      const result = await service.findAll('user-001', 'area-1');

      expect(result[0].area).toBeDefined();
      expect(result[0].area.id).toBe('area-1');
      expect(result[0].area.name).toBe('Taksim Meydanı');
    });

    it('should handle database errors', async () => {
      (prismaService.locationLog.findMany as jest.Mock).mockRejectedValue(
        new Error('Database connection lost'),
      );

      await expect(service.findAll()).rejects.toThrow(
        'Database connection lost',
      );
    });

    it('should return logs ordered by enteredAt descending', async () => {
      // Tarih sırasına göre düzenlenmiş loglar
      const orderedLogs = [...mockLogs].sort(
        (a, b) => b.enteredAt.getTime() - a.enteredAt.getTime(),
      );
      (prismaService.locationLog.findMany as jest.Mock).mockResolvedValue(
        orderedLogs,
      );

      const result = await service.findAll();

      expect(prismaService.locationLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { enteredAt: 'desc' },
        }),
      );
      expect(result).toEqual(orderedLogs);
    });
  });
});
