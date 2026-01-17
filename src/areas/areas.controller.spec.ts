import { Test, TestingModule } from '@nestjs/testing';
import { Area } from '@prisma/client';
import { AreasController } from './areas.controller';
import { AreasService } from './areas.service';
import { CreateAreaDto } from './dto/create-area.dto';

describe('AreasController', () => {
  let controller: AreasController;
  let areasService: jest.Mocked<AreasService>;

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
    const mockAreasService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AreasController],
      providers: [
        {
          provide: AreasService,
          useValue: mockAreasService,
        },
      ],
    }).compile();

    controller = module.get<AreasController>(AreasController);
    areasService = module.get(AreasService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });
  });

  describe('create (POST /areas)', () => {
    it('should create a new area', async () => {
      const createAreaDto: CreateAreaDto = {
        name: 'Taksim Meydanı',
        latitude: 41.0369,
        longitude: 28.985,
        radius: 500,
      };

      areasService.create.mockResolvedValue(mockArea);

      const result = await controller.create(createAreaDto);

      expect(areasService.create).toHaveBeenCalledWith(createAreaDto);
      expect(areasService.create).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockArea);
    });

    it('should handle area creation with different coordinates', async () => {
      const createAreaDto: CreateAreaDto = {
        name: 'Kadıköy',
        latitude: 40.9906,
        longitude: 29.0236,
        radius: 300,
      };

      const expectedArea = { ...mockArea, ...createAreaDto };
      areasService.create.mockResolvedValue(expectedArea);

      const result = await controller.create(createAreaDto);

      expect(result.name).toBe('Kadıköy');
      expect(result.latitude).toBe(40.9906);
    });

    it('should handle service errors', async () => {
      const createAreaDto: CreateAreaDto = {
        name: 'Error Area',
        latitude: 41.0,
        longitude: 29.0,
        radius: 100,
      };

      areasService.create.mockRejectedValue(new Error('Creation failed'));

      await expect(controller.create(createAreaDto)).rejects.toThrow(
        'Creation failed',
      );
    });
  });

  describe('findAll (GET /areas)', () => {
    it('should return all areas', async () => {
      const mockAreas: Area[] = [
        mockArea,
        { ...mockArea, id: 'area-2', name: 'Kadıköy' },
        { ...mockArea, id: 'area-3', name: 'Beşiktaş' },
      ];

      areasService.findAll.mockResolvedValue(mockAreas);

      const result = await controller.findAll();

      expect(areasService.findAll).toHaveBeenCalledTimes(1);
      expect(result).toHaveLength(3);
      expect(result).toEqual(mockAreas);
    });

    it('should return empty array when no areas exist', async () => {
      areasService.findAll.mockResolvedValue([]);

      const result = await controller.findAll();

      expect(result).toHaveLength(0);
    });

    it('should handle service errors in findAll', async () => {
      areasService.findAll.mockRejectedValue(new Error('Database error'));

      await expect(controller.findAll()).rejects.toThrow('Database error');
    });
  });
});
