import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  FacebookAuthProvider,
  OAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import { auth } from '../../firebaseConfig';
import * as Google from 'expo-auth-session/providers/google';
import * as Facebook from 'expo-auth-session/providers/facebook';
import * as AuthSession from 'expo-auth-session';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// OAuth Configuration - Get these from Firebase Console & Google Cloud Console
// 1. Go to Firebase Console > Project Settings > General
// 2. Scroll to "Your apps" and find the Web app
// 3. Go to Google Cloud Console > APIs & Services > Credentials
// 4. Create OAuth 2.0 Client IDs for Web, iOS, and Android

const GOOGLE_WEB_CLIENT_ID = Constants.expoConfig?.extra?.googleWebClientId || '';
const GOOGLE_IOS_CLIENT_ID = Constants.expoConfig?.extra?.googleIosClientId || '';
const GOOGLE_ANDROID_CLIENT_ID = Constants.expoConfig?.extra?.googleAndroidClientId || '';
const FACEBOOK_APP_ID = Constants.expoConfig?.extra?.facebookAppId || '';

export const signIn = async (email, password) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

export const signUp = async (email, password) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

export const logOut = async () => {
  await signOut(auth);
};

export const getIdToken = async () => {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken();
};

export const subscribeToAuthChanges = (callback) => {
  return onAuthStateChanged(auth, callback);
};

// Google Sign In
export const useGoogleAuth = () => {
  // For development builds and standalone apps, use the native scheme
  const redirectUri = AuthSession.makeRedirectUri({
    scheme: 'barmadness',
    path: 'oauth',
  });

  console.log('[OAuth] Google Redirect URI:', redirectUri);

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    iosClientId: GOOGLE_IOS_CLIENT_ID,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID,
    redirectUri,
    scopes: ['profile', 'email'],
  });

  return { request, response, promptAsync, redirectUri };
};

// Check if OAuth is configured
export const isGoogleAuthConfigured = () => !!GOOGLE_WEB_CLIENT_ID;
export const isFacebookAuthConfigured = () => !!FACEBOOK_APP_ID;

export const signInWithGoogle = async (idToken, accessToken) => {
  const credential = GoogleAuthProvider.credential(idToken, accessToken);
  const userCredential = await signInWithCredential(auth, credential);
  return userCredential.user;
};

// Facebook Sign In
export const useFacebookAuth = () => {
  const [request, response, promptAsync] = Facebook.useAuthRequest({
    clientId: FACEBOOK_APP_ID,
  });

  return { request, response, promptAsync };
};

export const signInWithFacebook = async (accessToken) => {
  const credential = FacebookAuthProvider.credential(accessToken);
  const userCredential = await signInWithCredential(auth, credential);
  return userCredential.user;
};

// Apple Sign In (iOS only)
export const isAppleSignInAvailable = async () => {
  if (Platform.OS !== 'ios') return false;
  return await AppleAuthentication.isAvailableAsync();
};

export const signInWithApple = async () => {
  // Generate nonce for security
  const nonce = Math.random().toString(36).substring(2, 10);
  const hashedNonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    nonce
  );

  const appleCredential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce: hashedNonce,
  });

  const { identityToken } = appleCredential;
  const provider = new OAuthProvider('apple.com');
  const credential = provider.credential({
    idToken: identityToken,
    rawNonce: nonce,
  });

  const userCredential = await signInWithCredential(auth, credential);
  return userCredential.user;
};

export { auth };
