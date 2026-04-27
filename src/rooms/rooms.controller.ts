import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RoomsService } from './rooms.service';
import { RoomPayloadDto } from './dto/room-payload.dto';

@Controller('meeting-rooms')
@ApiTags('Meeting Rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of meeting rooms (optional filter by unitId)' })
  async getRooms(@Query('unitId') unitId?: string) {
    const rooms = await this.roomsService.listRooms(unitId);

    return {
      data: rooms,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create meeting room' })
  async createRoom(@Body() payload: RoomPayloadDto) {
    return {
      data: await this.roomsService.createRoom(payload),
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update meeting room by id' })
  async updateRoom(@Param('id') id: string, @Body() payload: RoomPayloadDto) {
    return {
      data: await this.roomsService.updateRoom(id, payload),
    };
  }
}
