// Settings — palette picker, WHOOP connection, sync controls.

import React, { useEffect, useState } from 'react';
import { ScrollView, View, Pressable, Alert } from 'react-native';
import { useTheme } from '@/theme';
import { useSettings } from '@/store/settings';
import { PALETTES, type PaletteKey, TYPE } from '@/tokens';
import { Btn, Card, Chip, Eyebrow, H, Num, Sub } from '@/components/Primitives';
import { disconnect, useWhoopAuth } from '@/whoop/auth';
import { loadTokens } from '@/whoop/tokens';
import { syncWhoop, type SyncSummary } from '@/whoop/sync';
import { WHOOP_CLIENT_ID, WHOOP_TOKEN_PROXY } from '@/whoop/config';

const PAL_DESC: Record<PaletteKey, string> = {
  signal: 'Electric lime on near-black. The default.',
  ember: 'Burnt orange on warm charcoal. Bold & athletic.',
  mono: 'Monochrome. No distraction, no color.',
  clinic: 'Turquoise on deep navy. Clinical precision.',
  solar: 'Amber gold. Warm, optimistic, daytime.',
  glacier: 'Light mode. Navy ink on cool whites.',
  plasma: 'Hot magenta on violet. Saturated cyberpunk.',
};

export default function SettingsScreen() {
  const t = useTheme();
  const { palette, setPalette } = useSettings();
  const [connected, setConnected] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<SyncSummary | null>(null);

  const onAuthSuccess = async () => {
    setConnected(true);
    void doSync();
  };

  const { request, promptAsync } = useWhoopAuth(onAuthSuccess);

  useEffect(() => {
    void (async () => {
      const tokens = await loadTokens();
      setConnected(!!tokens);
    })();
  }, []);

  const doSync = async () => {
    setSyncing(true);
    try {
      const summary = await syncWhoop(14);
      setLastSync(summary);
      if (summary.errors.length) {
        Alert.alert('Sync issues', summary.errors.join('\n'));
      }
    } catch (e) {
      Alert.alert('Sync failed', (e as Error).message);
    } finally {
      setSyncing(false);
    }
  };

  const onDisconnect = () => {
    Alert.alert('Disconnect WHOOP?', 'Tokens will be cleared. Your local data stays.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Disconnect', style: 'destructive',
        onPress: async () => { await disconnect(); setConnected(false); setLastSync(null); },
      },
    ]);
  };

  const onConnect = () => {
    if (!WHOOP_CLIENT_ID || !WHOOP_TOKEN_PROXY) {
      Alert.alert(
        'WHOOP not configured',
        'Set EXPO_PUBLIC_WHOOP_CLIENT_ID and EXPO_PUBLIC_WHOOP_TOKEN_PROXY in your .env file. See README.',
      );
      return;
    }
    promptAsync();
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.pal.bg0 }}
      contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 60 }}
    >
      <H size={32}>Settings</H>

      {/* WHOOP integration */}
      <Eyebrow style={{ marginTop: 24, marginBottom: 8 }}>INTEGRATIONS</Eyebrow>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <H size={18}>WHOOP</H>
            <Sub size={12} style={{ marginTop: 4 }}>
              {connected ? 'Connected' : 'Not connected'}
            </Sub>
          </View>
          <Chip
            color={connected ? t.pal.accent : t.pal.t1}
            filled={connected}
          >
            {connected ? 'LIVE' : 'OFF'}
          </Chip>
        </View>
        <View style={{ marginTop: 14, gap: 8 }}>
          {connected ? (
            <>
              <Btn onPress={doSync} disabled={syncing}>
                {syncing ? 'Syncing…' : 'Sync now'}
              </Btn>
              <Btn variant="danger" onPress={onDisconnect}>Disconnect</Btn>
              {lastSync && (
                <Sub size={11} style={{ marginTop: 6, textAlign: 'center', fontFamily: TYPE.mono }}>
                  LAST PULL · {lastSync.recoveryDays} days
                </Sub>
              )}
            </>
          ) : (
            <Btn onPress={onConnect} disabled={!request}>Connect WHOOP</Btn>
          )}
        </View>
      </Card>

      {/* Palette picker */}
      <Eyebrow style={{ marginTop: 24, marginBottom: 8 }}>APPEARANCE</Eyebrow>
      <View style={{ gap: 8 }}>
        {(Object.keys(PALETTES) as PaletteKey[]).map((key) => {
          const p = PALETTES[key];
          const active = palette === key;
          return (
            <Pressable
              key={key}
              onPress={() => setPalette(key)}
              style={({ pressed }) => ({
                backgroundColor: t.pal.bg2,
                borderColor: active ? p.accent : t.pal.border,
                borderWidth: 1,
                borderRadius: t.d.card,
                padding: 14,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              {/* Swatch */}
              <View style={{
                width: 64, height: 48, borderRadius: 10, overflow: 'hidden',
                borderWidth: 1, borderColor: t.pal.border,
                flexDirection: 'column',
              }}>
                <View style={{ flex: 1, flexDirection: 'row' }}>
                  <View style={{ flex: 2, backgroundColor: p.bg0 }} />
                  <View style={{ flex: 1, backgroundColor: p.bg2 }} />
                </View>
                <View style={{
                  flex: 1, backgroundColor: p.bg1, flexDirection: 'row',
                  alignItems: 'center', paddingHorizontal: 6, gap: 3,
                }}>
                  <View style={{ width: 14, height: 5, borderRadius: 2, backgroundColor: p.accent }} />
                  <View style={{ width: 8, height: 5, borderRadius: 2, backgroundColor: p.info }} />
                  <View style={{ width: 6, height: 5, borderRadius: 2, backgroundColor: p.warn }} />
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <H size={15}>{p.name}</H>
                  {active && <Chip color={p.accent} filled>ACTIVE</Chip>}
                </View>
                <Sub size={11} style={{ marginTop: 2 }}>{PAL_DESC[key]}</Sub>
              </View>
              <View style={{
                width: 20, height: 20, borderRadius: 10,
                borderWidth: 1.5, borderColor: active ? p.accent : t.pal.borderHi,
                alignItems: 'center', justifyContent: 'center',
              }}>
                {active && (
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: p.accent }} />
                )}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Sub size={11} style={{ marginTop: 24, textAlign: 'center', color: t.pal.t2 }}>
        Apex v0.1 · local data · {connected ? 'WHOOP linked' : 'WHOOP not linked'}
      </Sub>
    </ScrollView>
  );
}
