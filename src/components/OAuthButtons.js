import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Button, Text, Divider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  useGoogleAuth,
  useFacebookAuth,
  signInWithGoogle,
  signInWithFacebook,
  signInWithApple,
  isAppleSignInAvailable,
  isGoogleAuthConfigured,
  isFacebookAuthConfigured,
} from '../utils/firebase';
import { colors } from '../theme';

const OAuthButtons = ({ onSuccess, onError, isLoading, setIsLoading }) => {
  const [appleAvailable, setAppleAvailable] = useState(false);
  const { request: googleRequest, response: googleResponse, promptAsync: promptGoogle } = useGoogleAuth();
  const { request: facebookRequest, response: facebookResponse, promptAsync: promptFacebook } = useFacebookAuth();

  useEffect(() => {
    checkAppleAvailability();
  }, []);

  useEffect(() => {
    if (googleResponse?.type === 'success') {
      handleGoogleSuccess(googleResponse);
    }
  }, [googleResponse]);

  useEffect(() => {
    if (facebookResponse?.type === 'success') {
      handleFacebookSuccess(facebookResponse);
    }
  }, [facebookResponse]);

  const checkAppleAvailability = async () => {
    const available = await isAppleSignInAvailable();
    setAppleAvailable(available);
  };

  const handleGoogleSuccess = async (response) => {
    try {
      setIsLoading(true);
      const { id_token, access_token } = response.authentication;
      const user = await signInWithGoogle(id_token, access_token);
      onSuccess(user);
    } catch (error) {
      onError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFacebookSuccess = async (response) => {
    try {
      setIsLoading(true);
      const { access_token } = response.authentication;
      const user = await signInWithFacebook(access_token);
      onSuccess(user);
    } catch (error) {
      onError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    try {
      setIsLoading(true);
      const user = await signInWithApple();
      onSuccess(user);
    } catch (error) {
      if (error.code !== 'ERR_CANCELED') {
        onError(error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGooglePress = () => {
    promptGoogle();
  };

  const handleFacebookPress = () => {
    promptFacebook();
  };

  return (
    <View style={styles.container}>
      <View style={styles.dividerContainer}>
        <Divider style={styles.divider} />
        <Text style={styles.dividerText}>or continue with</Text>
        <Divider style={styles.divider} />
      </View>

      <View style={styles.buttonsContainer}>
        <Button
          mode="outlined"
          onPress={handleGooglePress}
          disabled={!googleRequest || isLoading}
          style={styles.oauthButton}
          contentStyle={styles.oauthButtonContent}
          labelStyle={styles.oauthButtonLabel}
          icon={() => (
            <MaterialCommunityIcons name="google" size={20} color={colors.amber[100]} />
          )}
        >
          Google
        </Button>

        <Button
          mode="outlined"
          onPress={handleFacebookPress}
          disabled={!facebookRequest || isLoading}
          style={styles.oauthButton}
          contentStyle={styles.oauthButtonContent}
          labelStyle={styles.oauthButtonLabel}
          icon={() => (
            <MaterialCommunityIcons name="facebook" size={20} color="#1877F2" />
          )}
        >
          Facebook
        </Button>

        {appleAvailable && Platform.OS === 'ios' ? (
          <Button
            mode="outlined"
            onPress={handleAppleSignIn}
            disabled={isLoading}
            style={styles.oauthButton}
            contentStyle={styles.oauthButtonContent}
            labelStyle={styles.oauthButtonLabel}
            icon={() => (
              <MaterialCommunityIcons name="apple" size={20} color={colors.amber[100]} />
            )}
          >
            Apple
          </Button>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  divider: {
    flex: 1,
    backgroundColor: colors.dark.border,
  },
  dividerText: {
    color: colors.amber[300],
    paddingHorizontal: 16,
    fontSize: 14,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  oauthButton: {
    borderColor: colors.dark.border,
    borderRadius: 8,
    minWidth: 100,
  },
  oauthButtonContent: {
    paddingVertical: 4,
  },
  oauthButtonLabel: {
    color: colors.amber[100],
    fontSize: 14,
  },
});

export default OAuthButtons;
