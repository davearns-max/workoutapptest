// Data-access functions. Thin wrappers over SQLite — keep SQL out of the UI.

import { getDb } from './client';

// ── Exercises ──────────────────────────────────────────────────────────

export type Exercise = {
  id: string;
  name: string;
  category: string;
  muscles: string[];
  defaultWeightKg: number | null;
  defaultReps: number | null;
  defaultRpe: number | null;
  defaultRestSec: number | null;
};

export async function listExercises(): Promise<Exercise[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    id: string; name: string; category: string; muscles_json: string;
    default_weight_kg: number | null; default_reps: number | null;
    default_rpe: number | null; default_rest_sec: number | null;
  }>('SELECT * FROM exercises ORDER BY name');
  return rows.map((r) => ({
    id: r.id, name: r.name, category: r.category,
    muscles: JSON.parse(r.muscles_json),
    defaultWeightKg: r.default_weight_kg,
    defaultReps: r.default_reps,
    defaultRpe: r.default_rpe,
    defaultRestSec: r.default_rest_sec,
  }));
}

export async function getExercise(id: string): Promise<Exercise | null> {
  const db = await getDb();
  const r = await db.getFirstAsync<{
    id: string; name: string; category: string; muscles_json: string;
    default_weight_kg: number | null; default_reps: number | null;
    default_rpe: number | null; default_rest_sec: number | null;
  }>('SELECT * FROM exercises WHERE id = ?', id);
  if (!r) return null;
  return {
    id: r.id, name: r.name, category: r.category,
    muscles: JSON.parse(r.muscles_json),
    defaultWeightKg: r.default_weight_kg,
    defaultReps: r.default_reps,
    defaultRpe: r.default_rpe,
    defaultRestSec: r.default_rest_sec,
  };
}

// ── Profile ────────────────────────────────────────────────────────────

export type Profile = {
  name: string | null;
  weightKg: number | null;
  heightCm: number | null;
  birthYear: number | null;
  sex: string | null;
  units: 'metric' | 'imperial';
};

export async function getProfile(): Promise<Profile> {
  const db = await getDb();
  const r = await db.getFirstAsync<{
    name: string | null; weight_kg: number | null; height_cm: number | null;
    birth_year: number | null; sex: string | null; units: string;
  }>('SELECT * FROM profile WHERE id = 1');
  return {
    name: r?.name ?? null,
    weightKg: r?.weight_kg ?? null,
    heightCm: r?.height_cm ?? null,
    birthYear: r?.birth_year ?? null,
    sex: r?.sex ?? null,
    units: (r?.units as 'metric' | 'imperial') ?? 'metric',
  };
}

export async function updateProfile(patch: Partial<Profile>): Promise<void> {
  const db = await getDb();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];
  if ('name' in patch)      { fields.push('name = ?');       values.push(patch.name ?? null); }
  if ('weightKg' in patch)  { fields.push('weight_kg = ?');  values.push(patch.weightKg ?? null); }
  if ('heightCm' in patch)  { fields.push('height_cm = ?');  values.push(patch.heightCm ?? null); }
  if ('birthYear' in patch) { fields.push('birth_year = ?'); values.push(patch.birthYear ?? null); }
  if ('sex' in patch)       { fields.push('sex = ?');        values.push(patch.sex ?? null); }
  if ('units' in patch)     { fields.push('units = ?');      values.push(patch.units ?? 'metric'); }
  if (fields.length === 0) return;
  fields.push('updated_at = ?');
  values.push(Date.now());
  values.push(1);
  await db.runAsync(`UPDATE profile SET ${fields.join(', ')} WHERE id = ?`, ...values);
}

// ── Workouts + Sets ────────────────────────────────────────────────────

export type Workout = {
  id: number;
  startedAt: number;
  finishedAt: number | null;
  focus: string | null;
  notes: string | null;
  durationSec: number | null;
  totalVolumeKg: number | null;
  avgRpe: number | null;
};

export type SetRow = {
  id: number;
  workoutId: number;
  exerciseId: string;
  setIdx: number;
  weightKg: number;
  reps: number;
  rpe: number | null;
  notes: string | null;
  loggedAt: number;
};

export async function startWorkout(focus?: string): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    'INSERT INTO workouts (started_at, focus) VALUES (?, ?)',
    Date.now(), focus ?? null,
  );
  return result.lastInsertRowId;
}

export async function finishWorkout(workoutId: number): Promise<void> {
  const db = await getDb();
  const w = await db.getFirstAsync<{ started_at: number }>(
    'SELECT started_at FROM workouts WHERE id = ?', workoutId,
  );
  if (!w) return;
  const now = Date.now();
  const sets = await db.getAllAsync<{ weight_kg: number; reps: number; rpe: number | null }>(
    'SELECT weight_kg, reps, rpe FROM sets WHERE workout_id = ?', workoutId,
  );
  const totalVolume = sets.reduce((s, x) => s + x.weight_kg * x.reps, 0);
  const rpes = sets.map((x) => x.rpe).filter((x): x is number => x != null);
  const avgRpe = rpes.length ? rpes.reduce((s, x) => s + x, 0) / rpes.length : null;
  await db.runAsync(
    'UPDATE workouts SET finished_at = ?, duration_sec = ?, total_volume_kg = ?, avg_rpe = ? WHERE id = ?',
    now, Math.round((now - w.started_at) / 1000), totalVolume, avgRpe, workoutId,
  );
}

export async function logSet(input: Omit<SetRow, 'id' | 'loggedAt'>): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    `INSERT INTO sets (workout_id, exercise_id, set_idx, weight_kg, reps, rpe, notes, logged_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    input.workoutId, input.exerciseId, input.setIdx,
    input.weightKg, input.reps, input.rpe ?? null, input.notes ?? null, Date.now(),
  );
  return result.lastInsertRowId;
}

export async function listRecentWorkouts(limit = 10): Promise<Workout[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    id: number; started_at: number; finished_at: number | null;
    focus: string | null; notes: string | null;
    duration_sec: number | null; total_volume_kg: number | null; avg_rpe: number | null;
  }>('SELECT * FROM workouts ORDER BY started_at DESC LIMIT ?', limit);
  return rows.map((r) => ({
    id: r.id, startedAt: r.started_at, finishedAt: r.finished_at,
    focus: r.focus, notes: r.notes, durationSec: r.duration_sec,
    totalVolumeKg: r.total_volume_kg, avgRpe: r.avg_rpe,
  }));
}

// ── Recovery (WHOOP-sourced) ───────────────────────────────────────────

export type RecoverySnapshot = {
  day: string;             // YYYY-MM-DD
  recoveryScore: number | null;
  hrvMs: number | null;
  restingHr: number | null;
  sleepHours: number | null;
  sleepScore: number | null;
  strain: number | null;
};

export async function upsertRecovery(s: RecoverySnapshot, rawJson?: object): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO recovery_snapshots (day, recovery_score, hrv_ms, resting_hr, sleep_hours, sleep_score, strain, source, raw_json, synced_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'whoop', ?, ?)
     ON CONFLICT(day) DO UPDATE SET
       recovery_score = excluded.recovery_score,
       hrv_ms = excluded.hrv_ms,
       resting_hr = excluded.resting_hr,
       sleep_hours = excluded.sleep_hours,
       sleep_score = excluded.sleep_score,
       strain = excluded.strain,
       raw_json = excluded.raw_json,
       synced_at = excluded.synced_at`,
    s.day, s.recoveryScore, s.hrvMs, s.restingHr, s.sleepHours, s.sleepScore, s.strain,
    rawJson ? JSON.stringify(rawJson) : null, Date.now(),
  );
}

export async function getLatestRecovery(): Promise<RecoverySnapshot | null> {
  const db = await getDb();
  const r = await db.getFirstAsync<{
    day: string; recovery_score: number | null; hrv_ms: number | null;
    resting_hr: number | null; sleep_hours: number | null;
    sleep_score: number | null; strain: number | null;
  }>('SELECT * FROM recovery_snapshots ORDER BY day DESC LIMIT 1');
  if (!r) return null;
  return {
    day: r.day, recoveryScore: r.recovery_score, hrvMs: r.hrv_ms,
    restingHr: r.resting_hr, sleepHours: r.sleep_hours,
    sleepScore: r.sleep_score, strain: r.strain,
  };
}

export async function getRecoveryRange(days: number): Promise<RecoverySnapshot[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    day: string; recovery_score: number | null; hrv_ms: number | null;
    resting_hr: number | null; sleep_hours: number | null;
    sleep_score: number | null; strain: number | null;
  }>('SELECT * FROM recovery_snapshots ORDER BY day DESC LIMIT ?', days);
  return rows.reverse().map((r) => ({
    day: r.day, recoveryScore: r.recovery_score, hrvMs: r.hrv_ms,
    restingHr: r.resting_hr, sleepHours: r.sleep_hours,
    sleepScore: r.sleep_score, strain: r.strain,
  }));
}
