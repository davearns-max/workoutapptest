// Placeholder — Progress screen. Next session: body comp trend, PR feed,
// recovery-weighted volume over time.

import React from 'react';
import { ScrollView, View } from 'react-native';
import { useTheme } from '@/theme';
import { Card, Eyebrow, H, Sub } from '@/components/Primitives';

export default function ProgressScreen() {
  const t = useTheme();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.pal.bg0 }}
      contentContainerStyle={{ padding: 20, paddingTop: 60 }}
    >
      <H size={32}>Progress</H>
      <Eyebrow style={{ marginTop: 8 }}>TRENDS · NEXT UP</Eyebrow>
      <View style={{ marginTop: 16 }}>
        <Card>
          <Sub>Body composition, PR feed, and recovery-weighted volume charts live here. Data already flows into SQLite — this screen just needs to read it.</Sub>
        </Card>
      </View>
    </ScrollView>
  );
}
