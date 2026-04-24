// Sync WHOOP data → SQLite. Idempotent: re-running upserts by day.

import { fetchRecentRecovery, fetchRecentSleep, fetchRecentCycles } from './client';
import { upsertRecovery } from '@/db/repos';

function dayKey(iso: string): string {
  return iso.slice(0, 10);
}

export type SyncSummary = {
  recoveryDays: number;
  sleepDays: number;
  cycleDays: number;
  errors: string[];
};

/**
 * Pull the last `days` of recovery, sleep, and cycle data from WHOOP and
 * merge into recovery_snapshots. WHOOP returns each as separate endpoints
 * keyed by cycle/sleep IDs — we collapse to one row per calendar day.
 */
export async function syncWhoop(days = 14): Promise<SyncSummary> {
  const errors: string[] = [];
  const byDay = new Map<string, {
    recovery?: number; hrv?: number; rhr?: number;
    sleepHours?: number; sleepScore?: number;
    strain?: number;
  }>();

  try {
    const recs = await fetchRecentRecovery(days);
    for (const r of recs) {
      if (r.score_state !== 'SCORED' || !r.score) continue;
      const day = dayKey(r.created_at);
      const slot = byDay.get(day) ?? {};
      slot.recovery = r.score.recovery_score;
      slot.hrv = r.score.hrv_rmssd_milli;
      slot.rhr = r.score.resting_heart_rate;
      byDay.set(day, slot);
    }
  } catch (e) {
    errors.push(`recovery: ${(e as Error).message}`);
  }

  try {
    const sleeps = await fetchRecentSleep(days);
    for (const s of sleeps) {
      if (s.nap) continue;
      const day = dayKey(s.end);
      const slot = byDay.get(day) ?? {};
      if (s.score) {
        const stage = s.score.stage_summary;
        const totalSleepMs = stage.total_in_bed_time_milli - stage.total_awake_time_milli;
        slot.sleepHours = totalSleepMs / (1000 * 60 * 60);
        slot.sleepScore = s.score.sleep_performance_percentage;
      }
      byDay.set(day, slot);
    }
  } catch (e) {
    errors.push(`sleep: ${(e as Error).message}`);
  }

  try {
    const cycles = await fetchRecentCycles(days);
    for (const c of cycles) {
      if (!c.score) continue;
      const day = dayKey(c.start);
      const slot = byDay.get(day) ?? {};
      slot.strain = c.score.strain;
      byDay.set(day, slot);
    }
  } catch (e) {
    errors.push(`cycle: ${(e as Error).message}`);
  }

  for (const [day, vals] of byDay) {
    await upsertRecovery({
      day,
      recoveryScore: vals.recovery ?? null,
      hrvMs: vals.hrv ?? null,
      restingHr: vals.rhr ?? null,
      sleepHours: vals.sleepHours ?? null,
      sleepScore: vals.sleepScore ?? null,
      strain: vals.strain ?? null,
    });
  }

  return {
    recoveryDays: byDay.size,
    sleepDays: byDay.size,
    cycleDays: byDay.size,
    errors,
  };
}
