import { Body, Controller, Get, Post } from '@nestjs/common';
import { AreasService } from './areas.service';
import { CreateAreaDto } from './dto/create-area.dto';

@Controller('areas')
export class AreasController {
  constructor(private readonly areasService: AreasService) {}

  /**
   * POST /areas
   * Yeni bir coğrafi alan tanımlar
   */
  @Post()
  create(@Body() createAreaDto: CreateAreaDto) {
    return this.areasService.create(createAreaDto);
  }

  /**
   * GET /areas
   * Tüm tanımlı alanları listeler
   */
  @Get()
  findAll() {
    return this.areasService.findAll();
  }
}
