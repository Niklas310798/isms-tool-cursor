import { Module } from '@nestjs/common';
import { ProtectionNeedsController } from './protection-needs.controller';
import { ProtectionNeedsService } from './protection-needs.service';
import { InheritanceService } from './inheritance.service';

@Module({
  controllers: [ProtectionNeedsController],
  providers: [ProtectionNeedsService, InheritanceService],
  exports: [ProtectionNeedsService, InheritanceService],
})
export class ProtectionNeedsModule {}

