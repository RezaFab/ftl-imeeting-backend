# Database Folder (Untuk Tester)

Folder ini disiapkan agar file dump database bisa ikut ke repository.

## Cara pakai

1. Taruh file dump SQL Anda di folder ini, misal:
   - `db/imeeting.sql`

2. Import ke MySQL lokal:

### Windows (PowerShell)

```powershell
mysql -h localhost -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS imeeting;"
mysql -h localhost -P 3306 -u root imeeting < .\db\imeeting.sql
```

### Linux/macOS

```bash
mysql -h localhost -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS imeeting;"
mysql -h localhost -P 3306 -u root imeeting < ./db/imeeting.sql
```

Jika user MySQL pakai password, tambahkan `-p`.

## Catatan

- File SQL di folder ini bisa di-commit agar tester langsung import dan test.
- Jika tidak pakai dump manual, tetap bisa pakai flow Prisma:
  - `npm run db:push -- --force-reset`
  - `npm run db:seed`
