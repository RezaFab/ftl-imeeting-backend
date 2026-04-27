import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBookingDto {
  @ApiProperty({ example: 'u_001', description: 'ID unit' })
  unitId!: string;

  @ApiProperty({ example: 'r_001', description: 'ID ruang meeting' })
  roomId!: string;

  @ApiProperty({ example: '2026-05-01', description: 'Tanggal meeting format YYYY-MM-DD' })
  meetingDate!: string;

  @ApiProperty({ example: '11:00', description: 'Jam mulai format HH:mm' })
  startTime!: string;

  @ApiProperty({ example: '13:00', description: 'Jam selesai format HH:mm' })
  endTime!: string;

  @ApiProperty({ example: 8, description: 'Jumlah peserta meeting' })
  participantCount!: number;

  @ApiProperty({
    example: ['SNACK_SIANG', 'MAKAN_SIANG'],
    description: 'Daftar tipe konsumsi',
    isArray: true,
    type: String,
  })
  consumptions!: string[];

  @ApiPropertyOptional({ example: 250000, description: 'Total nominal konsumsi' })
  consumptionAmount?: number;
}
