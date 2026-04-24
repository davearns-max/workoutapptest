import React from 'react';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useTheme } from '@/theme';
import { TYPE } from '@/tokens';

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: t.pal.bg1,
          borderTopColor: t.pal.border,
          borderTopWidth: 1,
          height: 64,
          paddingTop: 6,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: t.pal.accent,
        tabBarInactiveTintColor: t.pal.t2,
        tabBarLabelStyle: {
          fontFamily: TYPE.mono,
          fontSize: 10,
          letterSpacing: 1.2,
          textTransform: 'uppercase',
        },
      }}
    >
      <Tabs.Screen name="index"    options={{ title: 'Today', tabBarIcon: ({ color }) => <TabDot color={color} /> }} />
      <Tabs.Screen name="library"  options={{ title: 'Lifts', tabBarIcon: ({ color }) => <TabDot color={color} /> }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', tabBarIcon: ({ color }) => <TabDot color={color} /> }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: ({ color }) => <TabDot color={color} /> }} />
    </Tabs>
  );
}

function TabDot({ color }: { color: string }) {
  return <Text style={{ color, fontSize: 6, marginBottom: -2 }}>●</Text>;
}
