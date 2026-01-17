import { Controller, Get, Query } from '@nestjs/common';
import { LogsService } from './logs.service';

@Controller('logs')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  /**
   * GET /logs
   * Tüm konum loglarını listeler
   * Query parametreleri ile filtreleme yapılabilir
   *
   * @param userId - Belirli bir kullanıcının loglarını filtrele
   * @param areaId - Belirli bir alanın loglarını filtrele
   */
  @Get()
  findAll(@Query('userId') userId?: string, @Query('areaId') areaId?: string) {
    return this.logsService.findAll(userId, areaId);
  }
}
