import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { TextInput, Button, Text, HelperText, SegmentedButtons } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import useAuthStore from '../../stores/authStore';
import OAuthButtons from '../../components/OAuthButtons';
import { colors } from '../../theme';

const RegisterScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('patron');
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [secureConfirmEntry, setSecureConfirmEntry] = useState(true);
  const { register, isLoading, error, clearError } = useAuthStore();

  const passwordsMatch = password === confirmPassword;
  const isValidEmail = email.includes('@') && email.includes('.');
  const isValidPassword = password.length >= 6;
  const canSubmit = email && password && confirmPassword && passwordsMatch && isValidEmail && isValidPassword;

  const handleRegister = async () => {
    if (!canSubmit) return;
    try {
      await register(email, password, role);
    } catch (err) {
      // Error handled by store
    }
  };

  const handleNavigateToLogin = () => {
    clearError();
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={false}
        >
          <View style={styles.headerContainer} collapsable={false}>
            <Text variant="headlineMedium" style={styles.title}>
              Join the Battle
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Create your account to start voting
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
              error={email && !isValidEmail}
              theme={{
                colors: {
                  onSurfaceVariant: colors.amber[300],
                  primary: colors.amber[500],
                },
              }}
            />
            {email && !isValidEmail && (
              <HelperText type="error" visible>
                Please enter a valid email address
              </HelperText>
            )}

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
              error={password && !isValidPassword}
              theme={{
                colors: {
                  onSurfaceVariant: colors.amber[300],
                  primary: colors.amber[500],
                },
              }}
            />
            {password && !isValidPassword && (
              <HelperText type="error" visible>
                Password must be at least 6 characters
              </HelperText>
            )}

            <TextInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              mode="outlined"
              secureTextEntry={secureConfirmEntry}
              dense
              right={
                <TextInput.Icon
                  icon={secureConfirmEntry ? 'eye' : 'eye-off'}
                  onPress={() => setSecureConfirmEntry(!secureConfirmEntry)}
                  forceTextInputFocus={false}
                />
              }
              style={styles.input}
              outlineColor={colors.dark.border}
              activeOutlineColor={colors.amber[500]}
              textColor={colors.amber[50]}
              outlineStyle={styles.inputOutline}
              error={confirmPassword && !passwordsMatch}
              theme={{
                colors: {
                  onSurfaceVariant: colors.amber[300],
                  primary: colors.amber[500],
                },
              }}
            />
            {confirmPassword && !passwordsMatch && (
              <HelperText type="error" visible>
                Passwords do not match
              </HelperText>
            )}

            <Text variant="labelLarge" style={styles.roleLabel}>
              I am a:
            </Text>
            <SegmentedButtons
              value={role}
              onValueChange={setRole}
              buttons={[
                {
                  value: 'patron',
                  label: 'Patron',
                  icon: 'account',
                },
                {
                  value: 'bar_owner',
                  label: 'Bar Owner',
                  icon: 'store',
                },
              ]}
              style={styles.segmentedButtons}
            />

            {error && (
              <HelperText type="error" visible={!!error} style={styles.errorText}>
                {error}
              </HelperText>
            )}

            <Button
              mode="contained"
              onPress={handleRegister}
              loading={isLoading}
              disabled={isLoading || !canSubmit}
              style={styles.button}
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
            >
              Create Account
            </Button>

            <OAuthButtons
              onSuccess={(user) => {
                // OAuth registration handled by auth state listener
              }}
              onError={(error) => {
                // Error will be set by the auth flow
              }}
              isLoading={isLoading}
              setIsLoading={(loading) => {}}
            />

            <View style={styles.loginContainer}>
              <Text variant="bodyMedium" style={styles.loginText}>
                Already have an account?
              </Text>
              <Button
                mode="text"
                onPress={handleNavigateToLogin}
                textColor={colors.amber[400]}
              >
                Sign In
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
    padding: 24,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    color: colors.amber[500],
    fontWeight: 'bold',
  },
  subtitle: {
    color: colors.amber[200],
    marginTop: 8,
  },
  formContainer: {
    width: '100%',
  },
  input: {
    marginBottom: 8,
    backgroundColor: colors.dark.surface,
  },
  inputOutline: {
    borderRadius: 8,
    borderWidth: 1,
  },
  roleLabel: {
    color: colors.amber[200],
    marginTop: 16,
    marginBottom: 12,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  errorText: {
    color: colors.status.error,
    marginBottom: 8,
  },
  button: {
    marginTop: 16,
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
  loginContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  loginText: {
    color: colors.amber[100],
  },
});

export default RegisterScreen;
