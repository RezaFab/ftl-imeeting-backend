import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MasterDataService {
  constructor(private readonly prisma: PrismaService) {}

  async listUnits() {
    return this.prisma.unit.findMany({
      orderBy: [{ name: 'asc' }],
      select: {
        id: true,
        name: true,
      },
    });
  }

  async listConsumptionTypes() {
    return this.prisma.consumptionType.findMany({
      orderBy: [{ id: 'asc' }],
      select: {
        id: true,
        label: true,
      },
    });
  }
}
