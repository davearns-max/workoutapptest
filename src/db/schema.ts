// SQLite schema. Single migration for v1; subsequent versions add migrations[].
//
// Design: one `profile` row (single user, this is a personal app). Workouts have
// many sets. Recovery snapshots come from WHOOP. PRs are derived from sets but
// stored explicitly for fast feed rendering.

export const SCHEMA_VERSION = 1;

export const MIGRATIONS: string[][] = [
  // v0 → v1
  [
    `CREATE TABLE IF NOT EXISTS schema_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );`,

    `CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT,
      weight_kg REAL,
      height_cm REAL,
      birth_year INTEGER,
      sex TEXT,
      units TEXT NOT NULL DEFAULT 'metric',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );`,

    `CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      muscles_json TEXT NOT NULL,
      default_weight_kg REAL,
      default_reps INTEGER,
      default_rpe INTEGER,
      default_rest_sec INTEGER
    );`,

    `CREATE TABLE IF NOT EXISTS workouts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at INTEGER NOT NULL,
      finished_at INTEGER,
      focus TEXT,
      notes TEXT,
      duration_sec INTEGER,
      total_volume_kg REAL,
      avg_rpe REAL
    );`,
    `CREATE INDEX IF NOT EXISTS idx_workouts_started_at ON workouts(started_at);`,

    `CREATE TABLE IF NOT EXISTS sets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workout_id INTEGER NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
      exercise_id TEXT NOT NULL REFERENCES exercises(id),
      set_idx INTEGER NOT NULL,
      weight_kg REAL NOT NULL,
      reps INTEGER NOT NULL,
      rpe REAL,
      notes TEXT,
      logged_at INTEGER NOT NULL
    );`,
    `CREATE INDEX IF NOT EXISTS idx_sets_workout ON sets(workout_id);`,
    `CREATE INDEX IF NOT EXISTS idx_sets_exercise ON sets(exercise_id, logged_at);`,

    `CREATE TABLE IF NOT EXISTS prs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exercise_id TEXT NOT NULL REFERENCES exercises(id),
      pr_type TEXT NOT NULL,
      value REAL NOT NULL,
      unit TEXT NOT NULL,
      delta REAL,
      set_id INTEGER REFERENCES sets(id) ON DELETE SET NULL,
      note TEXT,
      achieved_at INTEGER NOT NULL
    );`,
    `CREATE INDEX IF NOT EXISTS idx_prs_exercise_type ON prs(exercise_id, pr_type, achieved_at);`,

    `CREATE TABLE IF NOT EXISTS recovery_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL UNIQUE,
      recovery_score INTEGER,
      hrv_ms REAL,
      resting_hr INTEGER,
      sleep_hours REAL,
      sleep_score INTEGER,
      strain REAL,
      source TEXT NOT NULL DEFAULT 'whoop',
      raw_json TEXT,
      synced_at INTEGER NOT NULL
    );`,
    `CREATE INDEX IF NOT EXISTS idx_recovery_day ON recovery_snapshots(day);`,

    `CREATE TABLE IF NOT EXISTS body_comp (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL,
      weight_kg REAL,
      body_fat_pct REAL,
      lean_mass_kg REAL,
      source TEXT,
      logged_at INTEGER NOT NULL
    );`,
    `CREATE INDEX IF NOT EXISTS idx_body_comp_day ON body_comp(day);`,

    `CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      exercise_id TEXT REFERENCES exercises(id),
      target REAL NOT NULL,
      start_value REAL NOT NULL,
      unit TEXT NOT NULL,
      priority INTEGER NOT NULL DEFAULT 1,
      eta_iso TEXT,
      created_at INTEGER NOT NULL,
      archived_at INTEGER
    );`,

    `CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exercise_id TEXT REFERENCES exercises(id),
      workout_id INTEGER REFERENCES workouts(id) ON DELETE CASCADE,
      set_id INTEGER REFERENCES sets(id) ON DELETE CASCADE,
      text TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );`,
  ],
];
