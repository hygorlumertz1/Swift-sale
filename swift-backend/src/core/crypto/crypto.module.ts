import { Module } from '@nestjs/common';
import { CryptoService } from './crypto.service';
import { HashService } from './hash.service';

@Module({
  providers: [CryptoService, HashService],
  exports: [CryptoService, HashService], // IMPORTANTE: exportar os serviços
})
export class CryptoModule {}