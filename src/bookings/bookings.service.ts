import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

type BookingListItem = {
  id: string;
  unitId: string;
  unitName: string;
  roomId: string;
  roomName: string;
  roomCapacity: number;
  meetingDate: string;
  startTime: string;
  endTime: string;
  participantCount: number;
  consumptions: string[];
  consumptionAmount: number;
};

type ValidatedCreateBooking = {
  unitId: string;
  roomId: string;
  meetingDate: string;
  startTime: string;
  endTime: string;
  participantCount: number;
  consumptions: string[];
  consumptionAmount: number;
};

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async listBookings(pageRaw?: string, perPageRaw?: string) {
    const page = this.parsePositiveInteger(pageRaw ?? '1', 'page');
    const perPage = this.parsePositiveInteger(perPageRaw ?? '10', 'perPage');

    const [total, bookings] = await this.prisma.$transaction([
      this.prisma.meetingBooking.count(),
      this.prisma.meetingBooking.findMany({
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: [{ meetingDate: 'desc' }, { startTime: 'desc' }, { id: 'desc' }],
        include: {
          unit: { select: { id: true, name: true } },
          room: { select: { id: true, name: true, capacity: true } },
          consumptions: {
            include: {
              consumptionType: { select: { id: true } },
            },
          },
        },
      }),
    ]);

    return {
      data: bookings.map((booking) => this.toListItem(booking)),
      meta: {
        page,
        perPage,
        total,
      },
    };
  }

  async createBooking(payload: CreateBookingDto): Promise<BookingListItem> {
    const booking = this.validateCreatePayload(payload);

    const [unit, room, consumptionTypes] = await Promise.all([
      this.prisma.unit.findUnique({
        where: { id: booking.unitId },
        select: { id: true, name: true },
      }),
      this.prisma.meetingRoom.findUnique({
        where: { id: booking.roomId },
        select: { id: true, unitId: true, name: true, capacity: true },
      }),
      this.prisma.consumptionType.findMany({
        where: { id: { in: booking.consumptions } },
        select: { id: true },
      }),
    ]);

    if (!unit) {
      throw new NotFoundException(`unitId ${booking.unitId} was not found`);
    }

    if (!room) {
      throw new NotFoundException(`roomId ${booking.roomId} was not found`);
    }

    if (room.unitId !== booking.unitId) {
      throw new BadRequestException('roomId does not belong to provided unitId');
    }

    if (booking.participantCount > room.capacity) {
      throw new BadRequestException('participantCount exceeds room capacity');
    }

    if (consumptionTypes.length !== booking.consumptions.length) {
      throw new NotFoundException('One or more consumption types were not found');
    }

    const conflict = await this.prisma.meetingBooking.findFirst({
      where: {
        roomId: booking.roomId,
        meetingDate: booking.meetingDate,
        startTime: { lt: booking.endTime },
        endTime: { gt: booking.startTime },
      },
      select: { id: true },
    });

    if (conflict) {
      throw new ConflictException('Meeting room schedule conflicts with existing booking');
    }

    const bookingId = await this.generateBookingId();
    const created = await this.prisma.meetingBooking.create({
      data: {
        id: bookingId,
        unitId: booking.unitId,
        roomId: booking.roomId,
        meetingDate: booking.meetingDate,
        startTime: booking.startTime,
        endTime: booking.endTime,
        participantCount: booking.participantCount,
        consumptionAmount: booking.consumptionAmount,
        consumptions: booking.consumptions.length
          ? {
              create: booking.consumptions.map((consumptionTypeId) => ({ consumptionTypeId })),
            }
          : undefined,
      },
      include: {
        unit: { select: { id: true, name: true } },
        room: { select: { id: true, name: true, capacity: true } },
        consumptions: {
          include: {
            consumptionType: { select: { id: true } },
          },
        },
      },
    });

    return this.toListItem(created);
  }

  private toListItem(booking: {
    id: string;
    unitId: string;
    roomId: string;
    meetingDate: string;
    startTime: string;
    endTime: string;
    participantCount: number;
    consumptionAmount: number;
    unit: { id: string; name: string };
    room: { id: string; name: string; capacity: number };
    consumptions: Array<{ consumptionType: { id: string } }>;
  }): BookingListItem {
    return {
      id: booking.id,
      unitId: booking.unitId,
      unitName: booking.unit.name,
      roomId: booking.roomId,
      roomName: booking.room.name,
      roomCapacity: booking.room.capacity,
      meetingDate: booking.meetingDate,
      startTime: booking.startTime,
      endTime: booking.endTime,
      participantCount: booking.participantCount,
      consumptions: booking.consumptions
        .map((item) => item.consumptionType.id)
        .sort((a, b) => a.localeCompare(b)),
      consumptionAmount: booking.consumptionAmount,
    };
  }

  private validateCreatePayload(payload: CreateBookingDto): ValidatedCreateBooking {
    if (!payload || typeof payload !== 'object') {
      throw new BadRequestException('Request body is required');
    }

    const unitId = this.requireCode(payload.unitId, 'unitId');
    const roomId = this.requireCode(payload.roomId, 'roomId');
    const meetingDate = this.parseDateOnly(payload.meetingDate);
    const startTime = this.parseTime(payload.startTime, 'startTime');
    const endTime = this.parseTime(payload.endTime, 'endTime');
    const participantCount = this.parsePositiveInteger(payload.participantCount, 'participantCount');
    const consumptions = this.parseConsumptions(payload.consumptions);
    const consumptionAmount = this.parseNonNegativeInteger(
      payload.consumptionAmount ?? 0,
      'consumptionAmount',
    );

    if (this.toMinutes(startTime) >= this.toMinutes(endTime)) {
      throw new BadRequestException('startTime must be earlier than endTime');
    }

    return {
      unitId,
      roomId,
      meetingDate,
      startTime,
      endTime,
      participantCount,
      consumptions,
      consumptionAmount,
    };
  }

  private requireCode(value: unknown, fieldName: string): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new BadRequestException(`${fieldName} is required`);
    }

    return value.trim();
  }

  private parseDateOnly(rawValue: unknown): string {
    if (typeof rawValue !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(rawValue)) {
      throw new BadRequestException('meetingDate must use YYYY-MM-DD format');
    }

    const date = new Date(`${rawValue}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== rawValue) {
      throw new BadRequestException('meetingDate is invalid');
    }

    return rawValue;
  }

  private parseTime(rawValue: unknown, fieldName: string): string {
    if (typeof rawValue !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(rawValue)) {
      throw new BadRequestException(`${fieldName} must use HH:mm format`);
    }

    return rawValue;
  }

  private parseConsumptions(rawValue: unknown): string[] {
    if (!Array.isArray(rawValue)) {
      throw new BadRequestException('consumptions must be an array of strings');
    }

    const normalized = rawValue.map((value) => {
      if (typeof value !== 'string' || value.trim().length === 0) {
        throw new BadRequestException('consumptions must contain non-empty strings');
      }

      return value.trim();
    });

    const unique = [...new Set(normalized)];
    if (unique.length !== normalized.length) {
      throw new BadRequestException('consumptions cannot contain duplicates');
    }

    return unique;
  }

  private parsePositiveInteger(rawValue: unknown, fieldName: string): number {
    const value = Number(rawValue);
    if (!Number.isInteger(value) || value <= 0) {
      throw new BadRequestException(`${fieldName} must be a positive integer`);
    }

    return value;
  }

  private parseNonNegativeInteger(rawValue: unknown, fieldName: string): number {
    const value = Number(rawValue);
    if (!Number.isInteger(value) || value < 0) {
      throw new BadRequestException(`${fieldName} must be a non-negative integer`);
    }

    return value;
  }

  private toMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map((value) => Number(value));
    return hours * 60 + minutes;
  }

  private async generateBookingId(): Promise<string> {
    const lastBooking = await this.prisma.meetingBooking.findFirst({
      where: { id: { startsWith: 'bk_' } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: { id: true },
    });

    if (!lastBooking) {
      return 'bk_001';
    }

    const counterRaw = Number(lastBooking.id.replace('bk_', ''));
    const nextCounter = Number.isFinite(counterRaw) ? counterRaw + 1 : Date.now();
    const paddedCounter = `${nextCounter}`.padStart(3, '0');
    return `bk_${paddedCounter}`;
  }
}
