import { Stack, router, useSegments } from 'expo-router';
import { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { ExpenseProvider, useExpenses } from '@/context/ExpenseContext';

function AuthNavigationGuard() {
  const { isAuthenticated, isLoading } = useExpenses();
  const segments = useSegments();
  const redirectPending = useRef(false);

  useEffect(() => {
    if (segments[0] !== '(tabs)') {
      redirectPending.current = false;
      return;
    }
    if (isLoading || isAuthenticated || redirectPending.current) return;
    redirectPending.current = true;
    router.replace('/login' as never);
  }, [isAuthenticated, isLoading, segments]);

  return null;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <SafeAreaProvider>
        <ExpenseProvider>
          <AuthNavigationGuard />
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.bg },
              animation: 'fade',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="login" />
            <Stack.Screen name="signup" />
            <Stack.Screen name="(tabs)" />
          </Stack>
        </ExpenseProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
