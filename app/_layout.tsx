// Root layout. Initializes the database, hydrates settings, mounts the tab nav.

import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getDb } from '@/db/client';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme';

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const hydrate = useSettings((s) => s.hydrate);

  useEffect(() => {
    void (async () => {
      try {
        await Promise.all([getDb(), hydrate()]);
      } finally {
        setReady(true);
      }
    })();
  }, [hydrate]);

  if (!ready) return <SplashGate />;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#05070B' } }} />
    </SafeAreaProvider>
  );
}

function SplashGate() {
  return (
    <View style={{ flex: 1, backgroundColor: '#05070B', alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color="#C6F84E" />
    </View>
  );
}
