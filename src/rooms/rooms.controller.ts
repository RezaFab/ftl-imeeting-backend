import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RoomsService } from './rooms.service';

@Controller('meeting-rooms')
@ApiTags('Meeting Rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of meeting rooms by optional unitId' })
  async getRooms(@Query('unitId') unitId?: string) {
    const rooms = await this.roomsService.listRooms(unitId);

    return {
      data: rooms,
    };
  }
}
