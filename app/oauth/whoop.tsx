// Deep-link target for apex://oauth/whoop. The real code exchange is driven by
// useAuthRequest's own listener in useWhoopAuth — this screen just renders a
// friendly "returning to app…" state in case the user lands here manually.

import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { Eyebrow, Sub } from '@/components/Primitives';

export default function WhoopCallback() {
  const t = useTheme();
  const router = useRouter();

  useEffect(() => {
    const id = setTimeout(() => router.replace('/settings'), 800);
    return () => clearTimeout(id);
  }, [router]);

  return (
    <View style={{ flex: 1, backgroundColor: t.pal.bg0, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Eyebrow color={t.pal.accent}>WHOOP</Eyebrow>
      <Sub style={{ marginTop: 8, textAlign: 'center' }}>Returning to Apex…</Sub>
    </View>
  );
}
