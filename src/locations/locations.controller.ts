import { Controller, Post, Body } from '@nestjs/common';
import { LocationsService } from './locations.service';
import { CreateLocationDto } from './dto/create-location.dto';

@Controller('locations')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  /**
   * POST /locations
   * Kullanıcının konum bilgisini alır ve geofence kontrolü yapar
   */
  @Post()
  create(@Body() createLocationDto: CreateLocationDto) {
    return this.locationsService.processLocation(createLocationDto);
  }
}
