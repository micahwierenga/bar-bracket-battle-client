import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { api } from '../api/client';

// Configure how notifications are handled when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Request permissions and get push token
 * @returns {Promise<string|null>} The push token or null if not available
 */
export async function registerForPushNotifications() {
  let token = null;

  // Must be a physical device
  if (!Device.isDevice) {
    console.log('[Notifications] Must use physical device for push notifications');
    return null;
  }

  // Check existing permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // Request permissions if not already granted
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('[Notifications] Permission not granted');
    return null;
  }

  // Get the token
  try {
    // For Expo Go, we use the Expo push token
    // For standalone apps, you'd use the native device token
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: 'bf8f107b-116c-478b-aa65-f40a76ec10a3', // Your EAS project ID
    });
    token = tokenData.data;
    console.log('[Notifications] Push token:', token);
  } catch (error) {
    console.log('[Notifications] Error getting push token:', error);
    return null;
  }

  // Configure Android notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FFA500',
    });
  }

  return token;
}

/**
 * Save push token to the backend
 * @param {string} token - The push token
 */
export async function savePushToken(token) {
  if (!token) return;

  try {
    await api.users.updatePushToken(token);
    console.log('[Notifications] Push token saved to server');
  } catch (error) {
    console.log('[Notifications] Error saving push token:', error);
  }
}

/**
 * Add a listener for received notifications (app in foreground)
 * @param {Function} callback - Callback function
 * @returns {Function} Cleanup function
 */
export function addNotificationReceivedListener(callback) {
  const subscription = Notifications.addNotificationReceivedListener(callback);
  return () => subscription.remove();
}

/**
 * Add a listener for notification responses (user tapped notification)
 * @param {Function} callback - Callback function
 * @returns {Function} Cleanup function
 */
export function addNotificationResponseListener(callback) {
  const subscription = Notifications.addNotificationResponseReceivedListener(callback);
  return () => subscription.remove();
}

/**
 * Get the notification that was used to open the app (if any)
 * @returns {Promise<Object|null>} The notification response or null
 */
export async function getLastNotificationResponse() {
  return await Notifications.getLastNotificationResponseAsync();
}

/**
 * Schedule a local notification (for testing)
 * @param {Object} options - Notification options
 */
export async function scheduleLocalNotification({ title, body, data = {} }) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
    },
    trigger: null, // Immediately
  });
}
