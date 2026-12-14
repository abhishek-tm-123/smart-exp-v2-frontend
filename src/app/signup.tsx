import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
} from 'react-native';
import { Link, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useExpenses } from '@/context/ExpenseContext';

export default function SignupScreen() {
  const { signup } = useExpenses();
  const [name, setName] = useState('');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignup = async () => {
    try{
      await signup(name,email,password);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert(
        'Signup Error',
        error instanceof Error ? error.message : 'Something went wrong'
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.logo}>SX</Text>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Start your smart expense journey</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Abhishek"
              placeholderTextColor={Colors.dim}
              value={name}
              onChangeText={setName}
            />


            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="abhishek@smartexp.ai"
              placeholderTextColor={Colors.dim}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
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

            <Pressable style={styles.button} onPress={handleSignup}>
              <Text style={styles.buttonText}>Get started</Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Link href={'/login' as never} asChild>
              <Pressable>
                <Text style={styles.footerLink}>Login</Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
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
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.lg,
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
