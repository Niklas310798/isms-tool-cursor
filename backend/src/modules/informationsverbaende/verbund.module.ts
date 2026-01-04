import { Module } from '@nestjs/common';
import { VerbundController } from './verbund.controller';
import { VerbundService } from './verbund.service';
import { AccessService } from './access.service';

@Module({
  controllers: [VerbundController],
  providers: [VerbundService, AccessService],
  exports: [VerbundService, AccessService],
})
export class InformationsverbaendeModule {}

