import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Toast from 'react-native-toast-message';
import { initDatabase } from '../services/db';
import { useAppStore } from '../store/useAppStore';
import { Colors } from '../constants/theme';

export default function RootLayout() {
  const refreshData = useAppStore((s) => s.refreshData);
  const hydrateProfile = useAppStore((s) => s.hydrateProfile);

  useEffect(() => {
    (async () => {
      await initDatabase();
      await hydrateProfile();
      await refreshData();
    })();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.background },
          headerTintColor: Colors.text,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ title: 'Profile & Goals', presentation: 'modal' }} />
        <Stack.Screen name="food-detail" options={{ title: 'Add Food', presentation: 'modal' }} />
        <Stack.Screen name="add-recipe" options={{ title: 'Create Recipe', presentation: 'modal' }} />
      </Stack>
      <Toast />
    </>
  );
}
