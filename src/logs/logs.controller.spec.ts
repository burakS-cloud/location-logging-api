import { Test, TestingModule } from '@nestjs/testing';
import { LogsController } from './logs.controller';
import { LogsService } from './logs.service';

describe('LogsController', () => {
  let controller: LogsController;
  let logsService: jest.Mocked<LogsService>;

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
    const mockLogsService = {
      findAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LogsController],
      providers: [
        {
          provide: LogsService,
          useValue: mockLogsService,
        },
      ],
    }).compile();

    controller = module.get<LogsController>(LogsController);
    logsService = module.get(LogsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });
  });

  describe('findAll (GET /logs)', () => {
    it('should return all logs when no query params provided', async () => {
      logsService.findAll.mockResolvedValue(mockLogs);

      const result = await controller.findAll();

      expect(logsService.findAll).toHaveBeenCalledWith(undefined, undefined);
      expect(logsService.findAll).toHaveBeenCalledTimes(1);
      expect(result).toHaveLength(3);
      expect(result).toEqual(mockLogs);
    });

    it('should filter by userId when query param provided', async () => {
      const userLogs = mockLogs.filter((log) => log.userId === 'user-001');
      logsService.findAll.mockResolvedValue(userLogs);

      const result = await controller.findAll('user-001');

      expect(logsService.findAll).toHaveBeenCalledWith('user-001', undefined);
      expect(result).toHaveLength(2);
    });

    it('should filter by areaId when query param provided', async () => {
      const areaLogs = mockLogs.filter((log) => log.areaId === 'area-1');
      logsService.findAll.mockResolvedValue(areaLogs);

      const result = await controller.findAll(undefined, 'area-1');

      expect(logsService.findAll).toHaveBeenCalledWith(undefined, 'area-1');
      expect(result).toHaveLength(2);
    });

    it('should filter by both userId and areaId when both provided', async () => {
      const filteredLogs = mockLogs.filter(
        (log) => log.userId === 'user-001' && log.areaId === 'area-1',
      );
      logsService.findAll.mockResolvedValue(filteredLogs);

      const result = await controller.findAll('user-001', 'area-1');

      expect(logsService.findAll).toHaveBeenCalledWith('user-001', 'area-1');
      expect(result).toHaveLength(1);
    });

    it('should return empty array when no logs match', async () => {
      logsService.findAll.mockResolvedValue([]);

      const result = await controller.findAll('non-existent-user');

      expect(result).toHaveLength(0);
    });

    it('should handle service errors', async () => {
      logsService.findAll.mockRejectedValue(new Error('Service error'));

      await expect(controller.findAll()).rejects.toThrow('Service error');
    });

    it('should include area information in response', async () => {
      logsService.findAll.mockResolvedValue([mockLogs[0]]);

      const result = await controller.findAll('user-001', 'area-1');

      expect(result[0].area).toBeDefined();
      expect(result[0].area.name).toBe('Taksim Meydanı');
    });
  });
});
