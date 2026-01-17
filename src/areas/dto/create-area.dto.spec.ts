import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateAreaDto } from './create-area.dto';

describe('CreateAreaDto', () => {
  describe('validation', () => {
    it('should pass validation with valid data', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 'Taksim Meydanı',
        latitude: 41.0369,
        longitude: 28.985,
        radius: 500,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail when name is empty', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: '',
        latitude: 41.0369,
        longitude: 28.985,
        radius: 500,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('name');
    });

    it('should fail when name is missing', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        latitude: 41.0369,
        longitude: 28.985,
        radius: 500,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'name')).toBe(true);
    });

    it('should fail when latitude is below -90', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 'Test Area',
        latitude: -91,
        longitude: 28.985,
        radius: 500,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('latitude');
    });

    it('should fail when latitude is above 90', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 'Test Area',
        latitude: 91,
        longitude: 28.985,
        radius: 500,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('latitude');
    });

    it('should fail when longitude is below -180', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 'Test Area',
        latitude: 41.0369,
        longitude: -181,
        radius: 500,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('longitude');
    });

    it('should fail when longitude is above 180', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 'Test Area',
        latitude: 41.0369,
        longitude: 181,
        radius: 500,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('longitude');
    });

    it('should fail when radius is less than 1', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 'Test Area',
        latitude: 41.0369,
        longitude: 28.985,
        radius: 0,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('radius');
    });

    it('should fail when radius is negative', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 'Test Area',
        latitude: 41.0369,
        longitude: 28.985,
        radius: -100,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('radius');
    });

    it('should fail when radius is missing', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 'Test Area',
        latitude: 41.0369,
        longitude: 28.985,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'radius')).toBe(true);
    });

    it('should pass with minimum radius (1 meter)', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 'Tiny Area',
        latitude: 41.0369,
        longitude: 28.985,
        radius: 1,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with large radius', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 'Huge Area',
        latitude: 41.0369,
        longitude: 28.985,
        radius: 100000, // 100 km
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with boundary latitude values', async () => {
      // Min boundary
      const dtoMin = plainToInstance(CreateAreaDto, {
        name: 'South Pole',
        latitude: -90,
        longitude: 0,
        radius: 500,
      });
      const errorsMin = await validate(dtoMin);
      expect(errorsMin).toHaveLength(0);

      // Max boundary
      const dtoMax = plainToInstance(CreateAreaDto, {
        name: 'North Pole',
        latitude: 90,
        longitude: 0,
        radius: 500,
      });
      const errorsMax = await validate(dtoMax);
      expect(errorsMax).toHaveLength(0);
    });

    it('should pass with boundary longitude values', async () => {
      // Min boundary
      const dtoMin = plainToInstance(CreateAreaDto, {
        name: 'Date Line West',
        latitude: 0,
        longitude: -180,
        radius: 500,
      });
      const errorsMin = await validate(dtoMin);
      expect(errorsMin).toHaveLength(0);

      // Max boundary
      const dtoMax = plainToInstance(CreateAreaDto, {
        name: 'Date Line East',
        latitude: 0,
        longitude: 180,
        radius: 500,
      });
      const errorsMax = await validate(dtoMax);
      expect(errorsMax).toHaveLength(0);
    });

    it('should pass with decimal radius', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 'Precise Area',
        latitude: 41.0369,
        longitude: 28.985,
        radius: 250.5,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail when name is not a string', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: 12345,
        latitude: 41.0369,
        longitude: 28.985,
        radius: 500,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('name');
    });

    it('should pass with special characters in name', async () => {
      const dto = plainToInstance(CreateAreaDto, {
        name: "Taksim - İstanbul'un Kalbi (2024)",
        latitude: 41.0369,
        longitude: 28.985,
        radius: 500,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });
});
