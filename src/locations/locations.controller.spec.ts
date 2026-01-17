import { Test, TestingModule } from '@nestjs/testing';
import { CreateLocationDto } from './dto/create-location.dto';
import { LocationsController } from './locations.controller';
import { LocationsService } from './locations.service';

describe('LocationsController', () => {
  let controller: LocationsController;
  let locationsService: jest.Mocked<LocationsService>;

  beforeEach(async () => {
    const mockLocationsService = {
      processLocation: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LocationsController],
      providers: [
        {
          provide: LocationsService,
          useValue: mockLocationsService,
        },
      ],
    }).compile();

    controller = module.get<LocationsController>(LocationsController);
    locationsService = module.get(LocationsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });
  });

  describe('create (POST /locations)', () => {
    it('should call locationsService.processLocation with correct dto', async () => {
      const createLocationDto: CreateLocationDto = {
        userId: 'user-123',
        latitude: 41.0369,
        longitude: 28.985,
      };

      const expectedResult = {
        location: { latitude: 41.0369, longitude: 28.985 },
        enteredAreas: [{ id: 'area-1', name: 'Taksim' }],
        newLogs: 1,
        message: 'Kullanıcı 1 alana girdi',
      };

      locationsService.processLocation.mockResolvedValue(expectedResult);

      const result = await controller.create(createLocationDto);

      expect(locationsService.processLocation).toHaveBeenCalledWith(
        createLocationDto,
      );
      expect(locationsService.processLocation).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedResult);
    });

    it('should return correct response when user is not in any area', async () => {
      const createLocationDto: CreateLocationDto = {
        userId: 'user-456',
        latitude: 39.0,
        longitude: 27.0,
      };

      const expectedResult = {
        location: { latitude: 39.0, longitude: 27.0 },
        enteredAreas: [],
        newLogs: 0,
        message: 'Kullanıcı hiçbir alanın içinde değil',
      };

      locationsService.processLocation.mockResolvedValue(expectedResult);

      const result = await controller.create(createLocationDto);

      expect(result.enteredAreas).toHaveLength(0);
      expect(result.newLogs).toBe(0);
    });

    it('should return correct response when user enters multiple areas', async () => {
      const createLocationDto: CreateLocationDto = {
        userId: 'user-789',
        latitude: 41.0,
        longitude: 29.0,
      };

      const expectedResult = {
        location: { latitude: 41.0, longitude: 29.0 },
        enteredAreas: [
          { id: 'area-1', name: 'Area 1' },
          { id: 'area-2', name: 'Area 2' },
        ],
        newLogs: 2,
        message: 'Kullanıcı 2 alana girdi',
      };

      locationsService.processLocation.mockResolvedValue(expectedResult);

      const result = await controller.create(createLocationDto);

      expect(result.enteredAreas).toHaveLength(2);
      expect(result.newLogs).toBe(2);
    });

    it('should handle service errors gracefully', async () => {
      const createLocationDto: CreateLocationDto = {
        userId: 'user-error',
        latitude: 41.0,
        longitude: 29.0,
      };

      locationsService.processLocation.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(controller.create(createLocationDto)).rejects.toThrow(
        'Database error',
      );
    });
  });
});
