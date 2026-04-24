// Authenticated WHOOP API client. Auto-refreshes tokens before they expire.

import { WHOOP } from './config';
import { loadTokens } from './tokens';
import { refreshTokens } from './auth';

const REFRESH_BUFFER_MS = 60 * 1000;

async function getValidAccessToken(): Promise<string | null> {
  const tokens = await loadTokens();
  if (!tokens) return null;
  if (tokens.expiresAt - Date.now() > REFRESH_BUFFER_MS) {
    return tokens.accessToken;
  }
  const refreshed = await refreshTokens();
  if (!refreshed.ok) return null;
  return refreshed.tokens.accessToken;
}

async function whoopFetch<T>(path: string): Promise<T> {
  const token = await getValidAccessToken();
  if (!token) throw new Error('Not connected to WHOOP');
  const res = await fetch(`${WHOOP.apiBase}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(`WHOOP API ${path} failed: ${res.status} ${await res.text()}`);
  }
  return (await res.json()) as T;
}

// ── Types matching WHOOP API v1 responses ─────────────────────────────

type WhoopRecoveryRecord = {
  cycle_id: number;
  sleep_id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  score_state: 'SCORED' | 'PENDING_SCORE' | 'UNSCORABLE';
  score?: {
    user_calibrating: boolean;
    recovery_score: number;
    resting_heart_rate: number;
    hrv_rmssd_milli: number;
    spo2_percentage?: number;
    skin_temp_celsius?: number;
  };
};

type WhoopSleepRecord = {
  id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  start: string;
  end: string;
  timezone_offset: string;
  nap: boolean;
  score_state: string;
  score?: {
    stage_summary: {
      total_in_bed_time_milli: number;
      total_awake_time_milli: number;
      total_no_data_time_milli: number;
      total_light_sleep_time_milli: number;
      total_slow_wave_sleep_time_milli: number;
      total_rem_sleep_time_milli: number;
      sleep_cycle_count: number;
      disturbance_count: number;
    };
    sleep_needed: { baseline_milli: number; need_from_sleep_debt_milli: number };
    respiratory_rate: number;
    sleep_performance_percentage: number;
    sleep_consistency_percentage: number;
    sleep_efficiency_percentage: number;
  };
};

type WhoopCycleRecord = {
  id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  start: string;
  end?: string;
  timezone_offset: string;
  score_state: string;
  score?: {
    strain: number;
    kilojoule: number;
    average_heart_rate: number;
    max_heart_rate: number;
  };
};

type Paginated<T> = { records: T[]; next_token?: string };

// ── Public API ────────────────────────────────────────────────────────

export async function fetchRecentRecovery(limit = 14): Promise<WhoopRecoveryRecord[]> {
  const data = await whoopFetch<Paginated<WhoopRecoveryRecord>>(
    `/recovery?limit=${limit}`,
  );
  return data.records;
}

export async function fetchRecentSleep(limit = 14): Promise<WhoopSleepRecord[]> {
  const data = await whoopFetch<Paginated<WhoopSleepRecord>>(
    `/activity/sleep?limit=${limit}`,
  );
  return data.records;
}

export async function fetchRecentCycles(limit = 14): Promise<WhoopCycleRecord[]> {
  const data = await whoopFetch<Paginated<WhoopCycleRecord>>(
    `/cycle?limit=${limit}`,
  );
  return data.records;
}
