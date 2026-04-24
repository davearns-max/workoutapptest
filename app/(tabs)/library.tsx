// Placeholder — Lifts / Library screen. Next session: render seed exercises
// with 1RM, last performed, and PR badges.

import React from 'react';
import { ScrollView, View } from 'react-native';
import { useTheme } from '@/theme';
import { Card, Eyebrow, H, Sub } from '@/components/Primitives';

export default function LibraryScreen() {
  const t = useTheme();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.pal.bg0 }}
      contentContainerStyle={{ padding: 20, paddingTop: 60 }}
    >
      <H size={32}>Lifts</H>
      <Eyebrow style={{ marginTop: 8 }}>CATALOG · NEXT UP</Eyebrow>
      <View style={{ marginTop: 16 }}>
        <Card>
          <Sub>Library UI goes here. The seed exercises are already in SQLite — next session we'll render the full catalog with last-performed weight, 1RM estimates, and muscle-group colors.</Sub>
        </Card>
      </View>
    </ScrollView>
  );
}
