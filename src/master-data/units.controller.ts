import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MasterDataService } from './master-data.service';

@Controller('units')
@ApiTags('Units')
export class UnitsController {
  constructor(private readonly masterDataService: MasterDataService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of units' })
  async listUnits() {
    return {
      data: await this.masterDataService.listUnits(),
    };
  }
}
