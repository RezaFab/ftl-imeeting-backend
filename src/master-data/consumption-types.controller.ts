import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MasterDataService } from './master-data.service';

@Controller('consumption-types')
@ApiTags('Consumption Types')
export class ConsumptionTypesController {
  constructor(private readonly masterDataService: MasterDataService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of consumption types' })
  async listConsumptionTypes() {
    return {
      data: await this.masterDataService.listConsumptionTypes(),
    };
  }
}
