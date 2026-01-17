import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Bu modülü global yaparak her yerde kullanılabilir hale getiriyoruz
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
