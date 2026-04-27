import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  async listRooms(unitId?: string) {
    const normalizedUnitId = this.parseOptionalUnitId(unitId);

    if (normalizedUnitId) {
      const unit = await this.prisma.unit.findUnique({
        where: { id: normalizedUnitId },
        select: { id: true },
      });

      if (!unit) {
        throw new NotFoundException(`unitId ${normalizedUnitId} was not found`);
      }
    }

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

  private parseOptionalUnitId(unitId?: string): string | undefined {
    if (unitId === undefined) {
      return undefined;
    }

    if (typeof unitId !== 'string' || unitId.trim().length === 0) {
      throw new BadRequestException('unitId must be a non-empty string');
    }

    return unitId.trim();
  }
}
