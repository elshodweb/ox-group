import { Module } from '@nestjs/common';
import { OxApiService } from './ox-api.service';

@Module({
  providers: [OxApiService],
  exports: [OxApiService],
})
export class OxApiModule {}
