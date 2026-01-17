import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateLocationDto } from './create-location.dto';

describe('CreateLocationDto', () => {
  describe('validation', () => {
    it('should pass validation with valid data', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: 41.0369,
        longitude: 28.985,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail when userId is empty', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        userId: '',
        latitude: 41.0369,
        longitude: 28.985,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('userId');
    });

    it('should fail when userId is missing', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        latitude: 41.0369,
        longitude: 28.985,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'userId')).toBe(true);
    });

    it('should fail when latitude is below -90', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: -91,
        longitude: 28.985,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('latitude');
    });

    it('should fail when latitude is above 90', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: 91,
        longitude: 28.985,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('latitude');
    });

    it('should fail when longitude is below -180', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: 41.0369,
        longitude: -181,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('longitude');
    });

    it('should fail when longitude is above 180', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: 41.0369,
        longitude: 181,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('longitude');
    });

    it('should fail when latitude is not a number', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: 'not-a-number',
        longitude: 28.985,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('latitude');
    });

    it('should fail when longitude is not a number', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: 41.0369,
        longitude: 'not-a-number',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('longitude');
    });

    it('should pass with boundary latitude values', async () => {
      // Min boundary
      const dtoMin = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: -90,
        longitude: 0,
      });
      const errorsMin = await validate(dtoMin);
      expect(errorsMin).toHaveLength(0);

      // Max boundary
      const dtoMax = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: 90,
        longitude: 0,
      });
      const errorsMax = await validate(dtoMax);
      expect(errorsMax).toHaveLength(0);
    });

    it('should pass with boundary longitude values', async () => {
      // Min boundary
      const dtoMin = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: 0,
        longitude: -180,
      });
      const errorsMin = await validate(dtoMin);
      expect(errorsMin).toHaveLength(0);

      // Max boundary
      const dtoMax = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: 0,
        longitude: 180,
      });
      const errorsMax = await validate(dtoMax);
      expect(errorsMax).toHaveLength(0);
    });

    it('should pass with decimal coordinates', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: 41.036912345678,
        longitude: 28.985012345678,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with zero coordinates', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: 0,
        longitude: 0,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with negative coordinates', async () => {
      const dto = plainToInstance(CreateLocationDto, {
        userId: 'user-123',
        latitude: -33.8688,
        longitude: 151.2093,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });
});
