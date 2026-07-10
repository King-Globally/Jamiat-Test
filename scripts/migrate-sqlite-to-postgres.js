// scripts/migrate-sqlite-to-postgres.js
const { PrismaClient } = require('@prisma/client');
const { DatabaseSync } = require('node:sqlite');

async function main() {
  const pgPrisma = new PrismaClient();
  const sqliteDb = new DatabaseSync('db/custom.db');

  console.log('Starting migration from SQLite to Postgres...');

  // Helper to migrate a table
  async function migrateTable(tableName, prismaModel) {
    // Check if table already has data, if so skip to prevent duplicates
    const pgCount = await pgPrisma[prismaModel].count();
    if (pgCount > 0) {
      console.log(`Table "${tableName}" already has ${pgCount} records in Postgres. Skipping.`);
      return;
    }

    const rows = sqliteDb.prepare(`SELECT * FROM "${tableName}"`).all();
    console.log(`Migrating ${rows.length} rows for "${tableName}"...`);

    for (const row of rows) {
      const data = { ...row };
      
      // Parse dates if they are stored as strings or timestamps
      if (data.createdAt) data.createdAt = new Date(data.createdAt);
      if (data.updatedAt) data.updatedAt = new Date(data.updatedAt);
      
      // Convert booleans from integer (0/1) to true/false if needed
      if (tableName === 'LoginAttempt' && typeof data.success === 'number') {
        data.success = data.success === 1;
      }

      await pgPrisma[prismaModel].create({ data });
    }

    // Reset PostgreSQL auto-increment sequences so future inserts don't collide
    if (tableName !== 'User') {
      try {
        await pgPrisma.$executeRawUnsafe(
          `SELECT setval(pg_get_serial_sequence('"${tableName}"', 'id'), coalesce(max(id), 1)) FROM "${tableName}";`
        );
        console.log(`Reset sequence for "${tableName}".`);
      } catch (e) {
        console.warn(`Could not reset sequence for "${tableName}":`, e.message);
      }
    }

    console.log(`Successfully migrated "${tableName}".`);
  }

  // Table migration list (User must be first because AuditLog references it)
  const tables = [
    { sqlite: 'Article', prisma: 'article' },
    { sqlite: 'Fatwa', prisma: 'fatwa' },
    { sqlite: 'Download', prisma: 'download' },
    { sqlite: 'Announcement', prisma: 'announcement' },
    { sqlite: 'Hadith', prisma: 'hadith' },
    { sqlite: 'Dyk', prisma: 'dyk' },
    { sqlite: 'PrayerSchedule', prisma: 'prayerSchedule' },
    { sqlite: 'HijriMonth', prisma: 'hijriMonth' },
    { sqlite: 'User', prisma: 'user' },
    { sqlite: 'AuditLog', prisma: 'auditLog' },
    { sqlite: 'LoginAttempt', prisma: 'loginAttempt' }
  ];

  for (const table of tables) {
    try {
      await migrateTable(table.sqlite, table.prisma);
    } catch (e) {
      console.error(`Error migrating table "${table.sqlite}":`, e);
    }
  }

  await pgPrisma.$disconnect();
  console.log('Migration completed successfully!');
}

main().catch(console.error);
