import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useExpenses } from '@/context/ExpenseContext';

import { getMyProfile } from '@/services/auth';
import LoadingOverlay from '@/components/LoadingOverlay';

export default function LoginScreen() {
  const { login } = useExpenses();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try{
      setLoading(true);
      await login(identifier.trim(),password);

      router.replace("/(tabs)");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Login Failed ...")
    }finally{
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <LoadingOverlay
          visible={loading}
          message="Loading ..."
        />
        <View style={styles.header}>
          <Text style={styles.logo}>SX</Text>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to continue tracking with SmartExp</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Username or Email</Text>
          <TextInput
            style={styles.input}
            placeholder="abhishek@smartexp.ai"
            placeholderTextColor={Colors.dim}
            autoCapitalize="none"
            value={identifier}
            onChangeText={setIdentifier}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor={Colors.dim}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Pressable style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Login</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to SmartExp? </Text>
          <Link href={'/signup' as never} asChild>
            <Pressable>
              <Text style={styles.footerLink}>Sign up</Text>
            </Pressable>
          </Link>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  logo: {
    fontFamily: Fonts.bold,
    fontSize: 24,
    color: Colors.green,
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 32,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.dim,
  },
  form: {
    gap: Spacing.sm,
  },
  label: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.dim,
    marginTop: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.card,
    borderRadius: Radius.input,
    borderWidth: 1,
    borderColor: Colors.line,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    fontFamily: Fonts.regular,
    fontSize: 16,
    color: Colors.text,
  },
  button: {
    backgroundColor: Colors.green,
    borderRadius: Radius.pill,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  buttonText: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.bg,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.xl,
  },
  footerText: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.dim,
  },
  footerLink: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.green,
  },
});
