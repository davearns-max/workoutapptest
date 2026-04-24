// Home / Today screen. Shows live recovery from SQLite (synced from WHOOP)
// and a placeholder for today's session.

import React from 'react';
import { ScrollView, View, RefreshControl } from 'react-native';
import { useTheme } from '@/theme';
import { TYPE } from '@/tokens';
import { useRecovery } from '@/hooks/useRecovery';
import { Bar, Btn, Card, Chip, Eyebrow, H, Num, Ring, Spark, Sub } from '@/components/Primitives';

export default function HomeScreen() {
  const t = useTheme();
  const { latest, trend, refresh, loading } = useRecovery();

  const recovery = latest?.recoveryScore ?? null;
  const readinessColor =
    recovery == null ? t.pal.t1
    : recovery >= 67 ? t.pal.accent
    : recovery >= 34 ? t.pal.warn
    : t.pal.alert;
  const readinessLabel =
    recovery == null ? 'NOT SYNCED'
    : recovery >= 67 ? 'GREEN'
    : recovery >= 34 ? 'YELLOW' : 'RED';
  const readinessMsg =
    recovery == null ? 'Connect WHOOP in Settings to see live readiness.'
    : recovery >= 67 ? 'Full intensity. Push hard.'
    : recovery >= 34 ? 'Moderate session. Hold prescribed RPE.'
    : 'Deload today. Active recovery only.';

  const recoveryTrend = trend
    .map((r) => r.recoveryScore)
    .filter((v): v is number => v != null);
  const hrvTrend = trend
    .map((r) => r.hrvMs)
    .filter((v): v is number => v != null);

  const todayDate = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'short',
  });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.pal.bg0 }}
      contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 110 }}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={t.pal.t1} />
      }
    >
      <View style={{ marginBottom: 20 }}>
        <Eyebrow>{todayDate.toUpperCase()}</Eyebrow>
        <H size={34} style={{ marginTop: 6 }}>Ready to train.</H>
      </View>

      {/* Readiness hero */}
      <Card accent={readinessColor} pad={22} style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
          <Ring value={recovery ?? 0} color={readinessColor} size={112} stroke={7} label="RECOVERY" />
          <View style={{ flex: 1 }}>
            <Chip color={readinessColor} filled style={{ marginBottom: 10 }}>{readinessLabel}</Chip>
            <H size={18} style={{ marginBottom: 6 }}>{readinessMsg}</H>
            <Sub size={12}>
              {latest ? (
                <>
                  HRV <Sub size={12} color={t.pal.t0} style={{ fontFamily: TYPE.mono }}>{latest.hrvMs?.toFixed(0) ?? '—'}ms</Sub>
                  {' · '}
                  RHR <Sub size={12} color={t.pal.t0} style={{ fontFamily: TYPE.mono }}>{latest.restingHr ?? '—'}bpm</Sub>
                  {' · '}
                  Sleep <Sub size={12} color={t.pal.t0} style={{ fontFamily: TYPE.mono }}>{latest.sleepHours?.toFixed(1) ?? '—'}h</Sub>
                </>
              ) : 'No data yet — pull to refresh after connecting WHOOP.'}
            </Sub>
          </View>
        </View>
      </Card>

      {/* Trend cards */}
      {(recoveryTrend.length > 1 || hrvTrend.length > 1) && (
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
          {recoveryTrend.length > 1 && (
            <Card pad={14} style={{ flex: 1 }}>
              <Eyebrow>14D RECOVERY</Eyebrow>
              <Num size={26} style={{ marginTop: 6 }}>
                {Math.round(recoveryTrend.reduce((s, v) => s + v, 0) / recoveryTrend.length)}
              </Num>
              <View style={{ marginTop: 8 }}>
                <Spark data={recoveryTrend} color={t.pal.accent} height={32} filled />
              </View>
            </Card>
          )}
          {hrvTrend.length > 1 && (
            <Card pad={14} style={{ flex: 1 }}>
              <Eyebrow>14D HRV</Eyebrow>
              <Num size={26} style={{ marginTop: 6 }}>
                {Math.round(hrvTrend[hrvTrend.length - 1])}
              </Num>
              <View style={{ marginTop: 8 }}>
                <Spark data={hrvTrend} color={t.pal.info} height={32} filled />
              </View>
            </Card>
          )}
        </View>
      )}

      {/* Today's session — minimal placeholder until program engine is built */}
      <Card style={{ marginBottom: 12 }}>
        <Eyebrow color={t.pal.accent}>TODAY'S SESSION</Eyebrow>
        <H size={22} style={{ marginTop: 6 }}>Upper — Push Dominant</H>
        <Sub style={{ marginTop: 6, marginBottom: 14 }}>
          5 exercises · ~62 min · target volume 7,800 kg
        </Sub>
        <Btn onPress={() => { /* TODO: navigate to workout flow */ }}>Start Workout</Btn>
      </Card>

      {!latest && (
        <Card style={{ marginTop: 12 }}>
          <Eyebrow color={t.pal.warn}>NOT CONNECTED</Eyebrow>
          <Sub style={{ marginTop: 6 }}>
            Open Settings and connect WHOOP to see live readiness, HRV, and sleep.
          </Sub>
          <View style={{ marginTop: 8 }}>
            <Bar value={0} max={1} color={t.pal.warn} height={3} />
          </View>
        </Card>
      )}
    </ScrollView>
  );
}
