import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useExpenses } from '@/context/ExpenseContext';

export default function SplashScreen() {
  const { isAuthenticated, isLoading } = useExpenses();

  useEffect(() => {
    if (isLoading) return;
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        router.replace('/(tabs)' as never);
      } else {
        router.replace('/login' as never);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [isAuthenticated, isLoading]);

  return (
    <View style={styles.container}>
      <View style={styles.logoCircle}>
        <Text style={styles.logoText}>SX</Text>
      </View>
      <Text style={styles.brandName}>SmartExp</Text>
      <Text style={styles.tagline}>AI-Powered Expense Intelligence</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.greenDark,
    borderWidth: 1.5,
    borderColor: Colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  logoText: {
    fontFamily: Fonts.bold,
    fontSize: 32,
    color: Colors.green,
    letterSpacing: 1,
  },
  brandName: {
    fontFamily: Fonts.bold,
    fontSize: 30,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  tagline: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.dim,
  },
});
