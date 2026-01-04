import { Module } from '@nestjs/common';
import { BSIController } from './bsi.controller';
import { BSIService } from './bsi.service';
import { AssignmentsService } from './assignments.service';
import { ImplementationsService } from './implementations.service';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [AiModule],
  controllers: [BSIController],
  providers: [BSIService, AssignmentsService, ImplementationsService],
  exports: [BSIService, AssignmentsService, ImplementationsService],
})
export class BSIModule {}

