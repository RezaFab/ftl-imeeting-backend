import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('meeting-bookings')
@ApiTags('Meeting Bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get paginated meeting bookings' })
  async listBookings(
    @Query('page') page?: string,
    @Query('perPage') perPage?: string,
  ) {
    return this.bookingsService.listBookings(page, perPage);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create meeting booking' })
  async createBooking(@Body() payload: CreateBookingDto) {
    const booking = await this.bookingsService.createBooking(payload);

    return {
      data: booking,
    };
  }
}
