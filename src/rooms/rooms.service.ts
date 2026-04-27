import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RoomPayloadDto } from './dto/room-payload.dto';

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  async listRooms(unitId?: string) {
    const normalizedUnitId = this.parseOptionalCode(unitId, 'unitId');
    return this.prisma.meetingRoom.findMany({
      where: normalizedUnitId ? { unitId: normalizedUnitId } : undefined,
      orderBy: [{ name: 'asc' }],
      select: {
        id: true,
        unitId: true,
        name: true,
        capacity: true,
      },
    });
  }

  async createRoom(payload: RoomPayloadDto) {
    const normalized = this.validatePayload(payload);
    await this.ensureUnitExists(normalized.unitId);
    await this.ensureNoDuplicateName(normalized.unitId, normalized.name);

    const roomId = await this.generateRoomId();
    return this.prisma.meetingRoom.create({
      data: {
        id: roomId,
        unitId: normalized.unitId,
        name: normalized.name,
        capacity: normalized.capacity,
      },
      select: {
        id: true,
        unitId: true,
        name: true,
        capacity: true,
      },
    });
  }

  async updateRoom(id: string, payload: RoomPayloadDto) {
    const roomId = this.parseRequiredCode(id, 'id');
    const normalized = this.validatePayload(payload);

    const existing = await this.prisma.meetingRoom.findUnique({
      where: { id: roomId },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException(`meeting room with id ${roomId} was not found`);
    }

    await this.ensureUnitExists(normalized.unitId);
    await this.ensureNoDuplicateName(normalized.unitId, normalized.name, roomId);

    return this.prisma.meetingRoom.update({
      where: { id: roomId },
      data: {
        unitId: normalized.unitId,
        name: normalized.name,
        capacity: normalized.capacity,
      },
      select: {
        id: true,
        unitId: true,
        name: true,
        capacity: true,
      },
    });
  }

  private validatePayload(payload: RoomPayloadDto) {
    if (!payload || typeof payload !== 'object') {
      throw new BadRequestException('Request body is required');
    }

    return {
      unitId: this.parseRequiredCode(payload.unitId, 'unitId'),
      name: this.parseName(payload.name),
      capacity: this.parseCapacity(payload.capacity),
    };
  }

  private parseRequiredCode(value: unknown, fieldName: string) {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new BadRequestException(`${fieldName} is required`);
    }

    return value.trim();
  }

  private parseOptionalCode(value: unknown, fieldName: string) {
    if (value === undefined || value === null) {
      return undefined;
    }

    return this.parseRequiredCode(value, fieldName);
  }

  private parseName(value: unknown) {
    if (typeof value !== 'string') {
      throw new BadRequestException('name is required');
    }

    const trimmed = value.trim();
    if (!trimmed) {
      throw new BadRequestException('name is required');
    }

    return trimmed;
  }

  private parseCapacity(value: unknown) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed <= 0) {
      throw new BadRequestException('capacity must be a number greater than 0');
    }

    return parsed;
  }

  private async ensureUnitExists(unitId: string) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: unitId },
      select: { id: true },
    });

    if (!unit) {
      throw new BadRequestException(`unitId ${unitId} is not registered`);
    }
  }

  private async ensureNoDuplicateName(unitId: string, name: string, ignoreId?: string) {
    const duplicate = await this.prisma.meetingRoom.findFirst({
      where: {
        unitId,
        name,
        id: ignoreId ? { not: ignoreId } : undefined,
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException('room name already exists in the same unit');
    }
  }

  private async generateRoomId() {
    const lastRoom = await this.prisma.meetingRoom.findFirst({
      where: { id: { startsWith: 'r_' } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: { id: true },
    });

    if (!lastRoom) {
      return 'r_001';
    }

    const counterRaw = Number(lastRoom.id.replace('r_', ''));
    const nextCounter = Number.isFinite(counterRaw) ? counterRaw + 1 : Date.now();
    return `r_${`${nextCounter}`.padStart(3, '0')}`;
  }
}
