import { Module } from '@nestjs/common';
import { ConsumptionTypesController } from './consumption-types.controller';
import { MasterDataService } from './master-data.service';
import { UnitsController } from './units.controller';

@Module({
  controllers: [UnitsController, ConsumptionTypesController],
  providers: [MasterDataService],
})
export class MasterDataModule {}
