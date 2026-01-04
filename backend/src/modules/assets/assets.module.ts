import { Module } from '@nestjs/common';
import { AssetsController } from './assets.controller';
import { AssetsService } from './assets.service';
import { ITSystemsService } from './it-systems.service';
import { InformationService } from './information.service';
import { BusinessProcessesService } from './business-processes.service';
import { LinksService } from './links.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AssetsController],
  providers: [
    AssetsService,
    ITSystemsService,
    InformationService,
    BusinessProcessesService,
    LinksService,
  ],
  exports: [AssetsService],
})
export class AssetsModule {}

