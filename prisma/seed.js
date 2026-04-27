const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');

function getPrismaClient() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not configured');
  }

  const parsed = new URL(databaseUrl);
  if (!['mysql:', 'mariadb:'].includes(parsed.protocol)) {
    throw new Error('DATABASE_URL must use mysql:// or mariadb:// protocol');
  }

  const database = parsed.pathname.replace(/^\//, '');
  if (!database) {
    throw new Error('DATABASE_URL must include database name');
  }

  return new PrismaClient({
    adapter: new PrismaMariaDb({
      host: parsed.hostname,
      port: parsed.port ? Number(parsed.port) : 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database,
    }),
  });
}

async function main() {
  const prisma = getPrismaClient();

  try {
    const units = [
      { id: 'u_001', name: 'UNIT KEUANGAN' },
      { id: 'u_002', name: 'UNIT SDM' },
      { id: 'u_003', name: 'UNIT OPERASIONAL' },
      { id: 'u_004', name: 'UNIT IT' },
      { id: 'u_005', name: 'UNIT PENGADAAN' },
    ];

    const rooms = [
      { id: 'r_001', unitId: 'u_001', name: 'Ruang Prambanan', capacity: 10 },
      { id: 'r_002', unitId: 'u_002', name: 'Ruang Borobudur', capacity: 12 },
      { id: 'r_003', unitId: 'u_003', name: 'Ruang Bromo', capacity: 8 },
      { id: 'r_004', unitId: 'u_004', name: 'Ruang Mandalika', capacity: 15 },
      { id: 'r_005', unitId: 'u_005', name: 'Ruang Komodo', capacity: 20 },
    ];

    const consumptionTypes = [
      { id: 'SNACK_PAGI', label: 'Snack Pagi' },
      { id: 'SNACK_SIANG', label: 'Snack Siang' },
      { id: 'MAKAN_SIANG', label: 'Makan Siang' },
      { id: 'KOPI_TEH', label: 'Kopi dan Teh' },
      { id: 'MAKAN_MALAM', label: 'Makan Malam' },
    ];

    const bookings = [
      {
        id: 'bk_001',
        unitId: 'u_001',
        roomId: 'r_001',
        meetingDate: '2026-05-01',
        startTime: '09:00',
        endTime: '10:30',
        participantCount: 8,
        consumptionAmount: 120000,
        consumptions: ['SNACK_PAGI', 'KOPI_TEH'],
      },
      {
        id: 'bk_002',
        unitId: 'u_002',
        roomId: 'r_002',
        meetingDate: '2026-05-01',
        startTime: '11:00',
        endTime: '13:00',
        participantCount: 10,
        consumptionAmount: 250000,
        consumptions: ['SNACK_SIANG', 'MAKAN_SIANG'],
      },
      {
        id: 'bk_003',
        unitId: 'u_003',
        roomId: 'r_003',
        meetingDate: '2026-05-01',
        startTime: '14:00',
        endTime: '15:30',
        participantCount: 6,
        consumptionAmount: 80000,
        consumptions: ['KOPI_TEH'],
      },
      {
        id: 'bk_004',
        unitId: 'u_004',
        roomId: 'r_004',
        meetingDate: '2026-05-02',
        startTime: '09:00',
        endTime: '11:00',
        participantCount: 12,
        consumptionAmount: 300000,
        consumptions: ['SNACK_PAGI', 'MAKAN_SIANG'],
      },
      {
        id: 'bk_005',
        unitId: 'u_005',
        roomId: 'r_005',
        meetingDate: '2026-05-02',
        startTime: '13:00',
        endTime: '15:00',
        participantCount: 18,
        consumptionAmount: 420000,
        consumptions: ['SNACK_SIANG', 'MAKAN_SIANG', 'KOPI_TEH'],
      },
      {
        id: 'bk_006',
        unitId: 'u_001',
        roomId: 'r_001',
        meetingDate: '2026-05-03',
        startTime: '10:00',
        endTime: '12:00',
        participantCount: 9,
        consumptionAmount: 270000,
        consumptions: ['SNACK_SIANG', 'MAKAN_SIANG'],
      },
      {
        id: 'bk_007',
        unitId: 'u_002',
        roomId: 'r_002',
        meetingDate: '2026-05-03',
        startTime: '14:00',
        endTime: '16:00',
        participantCount: 11,
        consumptionAmount: 190000,
        consumptions: ['SNACK_SIANG', 'KOPI_TEH'],
      },
      {
        id: 'bk_008',
        unitId: 'u_003',
        roomId: 'r_003',
        meetingDate: '2026-05-04',
        startTime: '09:30',
        endTime: '11:00',
        participantCount: 7,
        consumptionAmount: 90000,
        consumptions: ['SNACK_PAGI'],
      },
      {
        id: 'bk_009',
        unitId: 'u_004',
        roomId: 'r_004',
        meetingDate: '2026-05-04',
        startTime: '13:00',
        endTime: '15:30',
        participantCount: 14,
        consumptionAmount: 350000,
        consumptions: ['MAKAN_SIANG', 'KOPI_TEH'],
      },
      {
        id: 'bk_010',
        unitId: 'u_005',
        roomId: 'r_005',
        meetingDate: '2026-05-05',
        startTime: '10:00',
        endTime: '12:30',
        participantCount: 16,
        consumptionAmount: 380000,
        consumptions: ['SNACK_SIANG', 'MAKAN_MALAM'],
      },
    ];

    await prisma.meetingBookingConsumption.deleteMany();
    await prisma.meetingBooking.deleteMany();
    await prisma.meetingRoom.deleteMany();
    await prisma.unit.deleteMany();
    await prisma.consumptionType.deleteMany();

    await prisma.unit.createMany({ data: units });
    await prisma.meetingRoom.createMany({ data: rooms });
    await prisma.consumptionType.createMany({ data: consumptionTypes });

    for (const booking of bookings) {
      await prisma.meetingBooking.create({
        data: {
          id: booking.id,
          unitId: booking.unitId,
          roomId: booking.roomId,
          meetingDate: booking.meetingDate,
          startTime: booking.startTime,
          endTime: booking.endTime,
          participantCount: booking.participantCount,
          consumptionAmount: booking.consumptionAmount,
          consumptions: {
            create: booking.consumptions.map((consumptionTypeId) => ({
              consumptionTypeId,
            })),
          },
        },
      });
    }

    console.log('Seed completed: 5 units, 5 rooms, 5 consumption types, 10 bookings');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
