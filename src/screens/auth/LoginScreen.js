import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { TextInput, Button, Text, HelperText } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import useAuthStore from '../../stores/authStore';
import OAuthButtons from '../../components/OAuthButtons';
import { colors } from '../../theme';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const { login, isLoading, error, clearError } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) return;
    try {
      await login(email, password);
    } catch (err) {
      // Error handled by store
    }
  };

  const handleNavigateToRegister = () => {
    clearError();
    navigation.navigate('Register');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={false}
        >
          <View style={styles.headerContainer} collapsable={false}>
            <Text variant="displaySmall" style={styles.title}>
              Bar
            </Text>
            <Text variant="headlineMedium" style={styles.subtitle}>
              Madness
            </Text>
            <Text variant="bodyMedium" style={styles.tagline}>
              Vote for your favorite bars
            </Text>
          </View>

          <View style={styles.formContainer} collapsable={false}>
            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              dense
              style={styles.input}
              outlineColor={colors.dark.border}
              activeOutlineColor={colors.amber[500]}
              textColor={colors.amber[50]}
              outlineStyle={styles.inputOutline}
              theme={{
                colors: {
                  onSurfaceVariant: colors.amber[300],
                  primary: colors.amber[500],
                },
              }}
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              secureTextEntry={secureTextEntry}
              dense
              right={
                <TextInput.Icon
                  icon={secureTextEntry ? 'eye' : 'eye-off'}
                  onPress={() => setSecureTextEntry(!secureTextEntry)}
                  forceTextInputFocus={false}
                />
              }
              style={styles.input}
              outlineColor={colors.dark.border}
              activeOutlineColor={colors.amber[500]}
              textColor={colors.amber[50]}
              outlineStyle={styles.inputOutline}
              theme={{
                colors: {
                  onSurfaceVariant: colors.amber[300],
                  primary: colors.amber[500],
                },
              }}
            />

            {error && (
              <HelperText type="error" visible={!!error} style={styles.errorText}>
                {error}
              </HelperText>
            )}

            <Button
              mode="contained"
              onPress={handleLogin}
              loading={isLoading}
              disabled={isLoading || !email || !password}
              style={styles.button}
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
            >
              Sign In
            </Button>

            <OAuthButtons
              onSuccess={(user) => {
                // OAuth login handled by auth state listener
              }}
              onError={(error) => {
                // Error will be set by the auth flow
              }}
              isLoading={isLoading}
              setIsLoading={(loading) => {}}
            />

            <View style={styles.registerContainer}>
              <Text variant="bodyMedium" style={styles.registerText}>
                Don't have an account?
              </Text>
              <Button
                mode="text"
                onPress={handleNavigateToRegister}
                textColor={colors.amber[400]}
              >
                Create Account
              </Button>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    color: colors.amber[500],
    fontWeight: 'bold',
  },
  subtitle: {
    color: colors.amber[400],
    fontWeight: '600',
  },
  tagline: {
    color: colors.amber[200],
    marginTop: 8,
  },
  formContainer: {
    width: '100%',
  },
  input: {
    marginBottom: 16,
    backgroundColor: colors.dark.surface,
  },
  inputOutline: {
    borderRadius: 8,
    borderWidth: 1,
  },
  errorText: {
    color: colors.status.error,
    marginBottom: 8,
  },
  button: {
    marginTop: 8,
    backgroundColor: colors.amber[500],
  },
  buttonContent: {
    paddingVertical: 8,
  },
  buttonLabel: {
    color: colors.dark.background,
    fontWeight: 'bold',
    fontSize: 16,
  },
  registerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  registerText: {
    color: colors.amber[100],
  },
});

export default LoginScreen;
