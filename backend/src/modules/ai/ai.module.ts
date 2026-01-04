import { Module } from '@nestjs/common';
import { GeminiService } from './gemini.service';
import { RuleEngineService } from './rule-engine.service';
import { ModuleAssignmentService } from './module-assignment.service';

@Module({
  providers: [GeminiService, RuleEngineService, ModuleAssignmentService],
  exports: [GeminiService, RuleEngineService, ModuleAssignmentService],
})
export class AiModule {}

