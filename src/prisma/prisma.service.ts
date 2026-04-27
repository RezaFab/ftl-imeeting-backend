import 'dotenv/config';
import { INestApplication, Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not configured');
    }

    super({
      adapter: new PrismaMariaDb(PrismaService.toAdapterConnectionConfig(databaseUrl)),
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async enableShutdownHooks(app: INestApplication) {
    process.on('beforeExit', async () => {
      await app.close();
    });
  }

  private static toAdapterConnectionConfig(databaseUrl: string) {
    const parsed = new URL(databaseUrl);
    if (!['mysql:', 'mariadb:'].includes(parsed.protocol)) {
      throw new Error('DATABASE_URL must use mysql:// or mariadb:// protocol');
    }

    const database = parsed.pathname.replace(/^\//, '');
    if (!database) {
      throw new Error('DATABASE_URL must include database name');
    }

    return {
      host: parsed.hostname,
      port: parsed.port ? Number(parsed.port) : 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database,
    };
  }
}
