import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../constants/Colors';
import { AuthProvider } from '@colekt/shared';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <AuthProvider>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Colors.surface },
            headerTintColor: Colors.textPrimary,
            headerTitleStyle: { fontWeight: 'bold' },
            contentStyle: { backgroundColor: Colors.background },
          }}
        >
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="card/[id]" options={{ presentation: 'modal', headerShown: false }} />
          <Stack.Screen name="add-card" options={{ presentation: 'modal', title: 'Add Card' }} />
          <Stack.Screen name="create-listing" options={{ presentation: 'modal', title: 'Create Listing' }} />
          <Stack.Screen name="edit-profile" options={{ presentation: 'modal', title: 'Edit Profile' }} />
        </Stack>
      </SafeAreaProvider>
    </AuthProvider>
  );
}
