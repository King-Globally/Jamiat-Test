// Zero-dependency migration: node:sqlite (built-in) + Neon HTTP API (fetch)
const { DatabaseSync } = require('node:sqlite');

// Connection string is loaded from the DATABASE_URL environment variable at runtime.
// This is a one-time migration script — DO NOT hardcode secrets.
const CONN_STRING = process.env.DATABASE_URL || 'postgresql://neondb_owner:PLACEHOLDER@ep-proud-breeze-abywm5rx-pooler.eu-west-2.aws.neon.tech/neondb?sslmode=require';
const API_URL = 'https://ep-proud-breeze-abywm5rx-pooler.eu-west-2.aws.neon.tech/sql';

async function neonQuery(query, params = []) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Neon-Connection-String': CONN_STRING,
      'Neon-Pool-Opt-In': 'true',
    },
    body: JSON.stringify({ query, params }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Neon HTTP ${res.status}: ${text}`);
  }
  return res.json();
}

const CREATE_TABLES = `
CREATE TABLE IF NOT EXISTS "Article" (
  id SERIAL PRIMARY KEY, title TEXT NOT NULL, cat TEXT NOT NULL, "catLabel" TEXT NOT NULL,
  date TEXT NOT NULL, excerpt TEXT NOT NULL, body TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS "Fatwa" (
  id SERIAL PRIMARY KEY, q TEXT NOT NULL, cat TEXT NOT NULL, answer TEXT NOT NULL,
  source TEXT NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS "Download" (
  id SERIAL PRIMARY KEY, title TEXT NOT NULL, cat TEXT NOT NULL, "catLabel" TEXT NOT NULL,
  meta TEXT NOT NULL, "desc" TEXT NOT NULL, filename TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS "Announcement" (
  id SERIAL PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, date TEXT NOT NULL,
  kind TEXT NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS "Hadith" (
  id SERIAL PRIMARY KEY, text TEXT NOT NULL, source TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS "Dyk" (
  id SERIAL PRIMARY KEY, text TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS "PrayerSchedule" (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, start TEXT NOT NULL,
  "end" TEXT NOT NULL, "order" INT NOT NULL
);
CREATE TABLE IF NOT EXISTS "HijriMonth" (
  id SERIAL PRIMARY KEY, number INT NOT NULL, "nameLatin" TEXT NOT NULL,
  "nameArabic" TEXT NOT NULL, note TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS "User" (
  id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, "passwordHash" TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(), "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS "AuditLog" (
  id SERIAL PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  action TEXT NOT NULL, entity TEXT NOT NULL, "entityId" TEXT, before TEXT, after TEXT,
  ip TEXT, "userAgent" TEXT, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "AuditLog_userId_createdAt_idx" ON "AuditLog"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "AuditLog_entity_createdAt_idx" ON "AuditLog"(entity, "createdAt");
CREATE TABLE IF NOT EXISTS "LoginAttempt" (
  id SERIAL PRIMARY KEY, ip TEXT NOT NULL, username TEXT NOT NULL,
  success BOOLEAN NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "LoginAttempt_ip_createdAt_idx" ON "LoginAttempt"(ip, "createdAt");
CREATE INDEX IF NOT EXISTS "LoginAttempt_createdAt_idx" ON "LoginAttempt"("createdAt");
`;

async function main() {
  const db = new DatabaseSync('db/custom.db');

  // Test connection
  console.log('Testing Neon HTTP connection...');
  try {
    const test = await neonQuery('SELECT 1 as ok');
    console.log('Connected to Neon!', JSON.stringify(test).slice(0, 100));
  } catch (e) {
    console.error('Connection failed:', e.message);
    process.exit(1);
  }

  // Create tables
  console.log('Creating tables...');
  const stmts = CREATE_TABLES.split(';').map(s => s.trim()).filter(s => s.length > 0);
  for (const stmt of stmts) {
    try {
      await neonQuery(stmt);
    } catch (e) {
      console.warn('Table stmt warning:', e.message.slice(0, 200));
    }
  }
  console.log('Tables created.');

  // Migrate each table
  const tables = [
    { name: 'Hadith', cols: ['id', 'text', 'source'] },
    { name: 'Dyk', cols: ['id', 'text'] },
    { name: 'PrayerSchedule', cols: ['id', 'name', 'start', 'end', 'order'] },
    { name: 'HijriMonth', cols: ['id', 'number', 'nameLatin', 'nameArabic', 'note'] },
    { name: 'Article', cols: ['id', 'title', 'cat', 'catLabel', 'date', 'excerpt', 'body', 'createdAt'] },
    { name: 'Fatwa', cols: ['id', 'q', 'cat', 'answer', 'source', 'createdAt'] },
    { name: 'Download', cols: ['id', 'title', 'cat', 'catLabel', 'meta', 'desc', 'filename', 'createdAt'] },
    { name: 'Announcement', cols: ['id', 'title', 'body', 'date', 'kind', 'createdAt'] },
    { name: 'User', cols: ['id', 'username', 'passwordHash', 'role', 'createdAt', 'updatedAt'] },
    { name: 'AuditLog', cols: ['id', 'userId', 'action', 'entity', 'entityId', 'before', 'after', 'ip', 'userAgent', 'createdAt'] },
    { name: 'LoginAttempt', cols: ['id', 'ip', 'username', 'success', 'createdAt'] },
  ];

  for (const table of tables) {
    // Check if already has data
    try {
      const countRes = await neonQuery(`SELECT COUNT(*) as c FROM "${table.name}"`);
      const count = countRes?.rows?.[0]?.c || countRes?.rows?.[0]?.C || 0;
      if (parseInt(count) > 0) {
        console.log(`"${table.name}" already has data (${count} rows). Skipping.`);
        continue;
      }
    } catch (e) { /* table might not exist yet */ }

    const rows = db.prepare(`SELECT * FROM "${table.name}"`).all();
    console.log(`Migrating ${rows.length} rows for "${table.name}"...`);

    for (const row of rows) {
      const values = table.cols.map(col => {
        let v = row[col];
        if (col === 'success' && typeof v === 'number') v = v === 1;
        if ((col === 'createdAt' || col === 'updatedAt') && v) v = new Date(v).toISOString();
        return v ?? null;
      });
      const placeholders = table.cols.map((_, i) => `$${i + 1}`).join(', ');
      const colNames = table.cols.map(c => `"${c}"`).join(', ');
      try {
        await neonQuery(`INSERT INTO "${table.name}" (${colNames}) VALUES (${placeholders})`, values);
      } catch (e) {
        console.error(`  Error inserting into ${table.name}:`, e.message.slice(0, 200));
      }
    }

    // Reset sequence
    if (table.name !== 'User') {
      try {
        await neonQuery(`SELECT setval(pg_get_serial_sequence('"${table.name}"','id'), coalesce(max(id),1)) FROM "${table.name}"`);
      } catch (e) { }
    }
    console.log(`  Done: "${table.name}".`);
  }

  console.log('\\nMigration complete!');
}

main().catch(e => { console.error('FATAL:', e); process.exit(1); });
