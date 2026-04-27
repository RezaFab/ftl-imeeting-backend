import { ApiProperty } from '@nestjs/swagger';

export class RoomPayloadDto {
  @ApiProperty({ example: 'u_001', description: 'ID unit pemilik ruang' })
  unitId!: string;

  @ApiProperty({ example: 'Ruang Prambanan', description: 'Nama ruang meeting' })
  name!: string;

  @ApiProperty({ example: 10, description: 'Kapasitas ruang' })
  capacity!: number;
}
