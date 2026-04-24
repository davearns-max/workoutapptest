// SQLite client. Single shared connection, lazy-initialized, runs migrations.

import * as SQLite from 'expo-sqlite';
import { MIGRATIONS, SCHEMA_VERSION } from './schema';
import { SEED_EXERCISES } from './seed';

const DB_NAME = 'apex.db';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) dbPromise = init();
  return dbPromise;
}

async function init(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const currentVersion = await readVersion(db);
  for (let v = currentVersion; v < SCHEMA_VERSION; v++) {
    const migration = MIGRATIONS[v];
    for (const stmt of migration) {
      await db.execAsync(stmt);
    }
  }
  await writeVersion(db, SCHEMA_VERSION);

  await ensureProfile(db);
  await ensureSeedExercises(db);

  return db;
}

async function readVersion(db: SQLite.SQLiteDatabase): Promise<number> {
  try {
    const row = await db.getFirstAsync<{ value: string }>(
      "SELECT value FROM schema_meta WHERE key = 'version'",
    );
    return row ? parseInt(row.value, 10) : 0;
  } catch {
    return 0;
  }
}

async function writeVersion(db: SQLite.SQLiteDatabase, v: number): Promise<void> {
  await db.runAsync(
    "INSERT OR REPLACE INTO schema_meta (key, value) VALUES ('version', ?)",
    String(v),
  );
}

async function ensureProfile(db: SQLite.SQLiteDatabase): Promise<void> {
  const existing = await db.getFirstAsync('SELECT id FROM profile WHERE id = 1');
  if (existing) return;
  const now = Date.now();
  await db.runAsync(
    `INSERT INTO profile (id, units, created_at, updated_at) VALUES (1, 'metric', ?, ?)`,
    now,
    now,
  );
}

async function ensureSeedExercises(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM exercises');
  if (row && row.c > 0) return;
  for (const ex of SEED_EXERCISES) {
    await db.runAsync(
      `INSERT INTO exercises (id, name, category, muscles_json, default_weight_kg, default_reps, default_rpe, default_rest_sec)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ex.id, ex.name, ex.category, JSON.stringify(ex.muscles),
      ex.defaultWeightKg, ex.defaultReps, ex.defaultRpe, ex.defaultRestSec,
    );
  }
}

// For tests / debug menu
export async function resetDb(): Promise<void> {
  const db = await getDb();
  await db.execAsync(`
    DROP TABLE IF EXISTS notes;
    DROP TABLE IF EXISTS goals;
    DROP TABLE IF EXISTS body_comp;
    DROP TABLE IF EXISTS recovery_snapshots;
    DROP TABLE IF EXISTS prs;
    DROP TABLE IF EXISTS sets;
    DROP TABLE IF EXISTS workouts;
    DROP TABLE IF EXISTS exercises;
    DROP TABLE IF EXISTS profile;
    DROP TABLE IF EXISTS schema_meta;
  `);
  dbPromise = null;
  await getDb();
}
