import { Module } from '@nestjs/common';
import { PdvService } from './services/pdv.service';
import { PdvController } from './controllers/pdv.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { CryptoModule } from '../core/crypto/crypto.module';

@Module({
  imports: [
    PrismaModule,
    CryptoModule,
  ],
  controllers: [PdvController],
  providers: [PdvService],
  exports: [PdvService],
})
export class PdvModule {}