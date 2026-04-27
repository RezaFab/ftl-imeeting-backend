# iMeeting Backend (Interview)

Backend ini untuk kebutuhan frontend iMeeting.
Fungsi utamanya:
- Master data: `units`, `meeting-rooms`, `consumption-types`
- Booking meeting room: list + create
- Validasi konflik jadwal

Base URL default: `http://localhost:3000`  
Swagger: `http://localhost:3000/api/docs`

## Jalankan Cepat (Tester)

### 1) Requirement
- Node.js 20+
- MySQL lokal aktif di `localhost:3306`

### 2) Setup project
```bash
npm install
copy .env.example .env
```

Pastikan `.env`:
```env
DATABASE_URL="mysql://root:@localhost:3306/imeeting"
PORT=3000
```

### 3) Siapkan database (pilih salah satu)

Opsi A - Pakai dump manual (jika ada file SQL di folder `db/`):
```powershell
mysql -h localhost -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS imeeting;"
mysql -h localhost -P 3306 -u root imeeting < .\db\imeeting.sql
```

Opsi B - Pakai Prisma (otomatis reset + seed):
```bash
npm run prisma:generate
npm run db:push -- --force-reset
npm run db:seed
```

### 4) Run backend
```bash
npm run start:dev
```

## Integrasi Frontend (Vite)

Di project frontend:
```bash
echo VITE_API_BASE_URL=http://localhost:3000 > .env.local
npm install
npm run dev -- --port 5173
```

Catatan: backend hanya mengizinkan CORS dari `http://localhost:5173`.

## Contoh Endpoint Meeting Rooms

### POST `/meeting-rooms`

Request:
```json
{
  "unitId": "u_001",
  "name": "Ruang Anggrek",
  "capacity": 14
}
```

Sukses `201`:
```json
{
  "data": {
    "id": "r_006",
    "unitId": "u_001",
    "name": "Ruang Anggrek",
    "capacity": 14
  }
}
```

Gagal validasi `400`:
```json
{
  "message": "capacity must be a number greater than 0"
}
```

Gagal konflik `409`:
```json
{
  "message": "room name already exists in the same unit"
}
```

### PUT `/meeting-rooms/:id`

Request:
```json
{
  "unitId": "u_002",
  "name": "Ruang Borobudur A",
  "capacity": 16
}
```

Sukses `200`:
```json
{
  "data": {
    "id": "r_002",
    "unitId": "u_002",
    "name": "Ruang Borobudur A",
    "capacity": 16
  }
}
```

Gagal tidak ditemukan `404`:
```json
{
  "message": "meeting room with id r_999 was not found"
}
```
