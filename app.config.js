export default ({ config }) => ({
  ...config,
  scheme: 'barmadness',
  extra: {
    // Google OAuth Client IDs
    // Get these from Google Cloud Console > APIs & Services > Credentials
    // Create OAuth 2.0 Client IDs for Web, iOS, and Android
    googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
    googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '',
    googleAndroidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '',

    // Facebook App ID from Facebook Developer Console
    facebookAppId: process.env.EXPO_PUBLIC_FACEBOOK_APP_ID || '',

    eas: {
      projectId: 'bf8f107b-116c-478b-aa65-f40a76ec10a3',
    },
  },
  ios: {
    ...config.ios,
    bundleIdentifier: 'com.barmadness.app',
    usesAppleSignIn: true,
    infoPlist: {
      CFBundleURLTypes: [
        {
          CFBundleURLSchemes: [
            // Google Sign-In URL scheme (reversed client ID)
            // Format: com.googleusercontent.apps.YOUR_IOS_CLIENT_ID
            `com.googleusercontent.apps.${(process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '').split('.')[0]}`,
          ],
        },
      ],
    },
  },
  android: {
    ...config.android,
    package: 'com.barmadness.app',
  },
});
