import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors } from '@/lib/theme';
import { InventoryProvider } from '@/store/inventory';

export default function RootLayout() {
  return (
    <InventoryProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text },
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home Inventory' }} />
        <Stack.Screen name="item/new" options={{ title: 'Add item', presentation: 'modal' }} />
        <Stack.Screen name="item/[id]/index" options={{ title: 'Item' }} />
        <Stack.Screen name="item/[id]/edit" options={{ title: 'Edit item', presentation: 'modal' }} />
      </Stack>
    </InventoryProvider>
  );
}
