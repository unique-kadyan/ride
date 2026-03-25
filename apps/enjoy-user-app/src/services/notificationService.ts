import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const getDevBaseUrl = () => {
  const debuggerHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (debuggerHost) {
    return `http://${debuggerHost}:8080/api`;
  }
  return 'http://localhost:8080/api';
};

const API_BASE_URL = __DEV__
  ? getDevBaseUrl()
  : 'https://api.rideenjoy.com/api';

// Notification types from backend
export enum NotificationType {
  DRIVER_ASSIGNED = 'DRIVER_ASSIGNED',
  DRIVER_ARRIVED = 'DRIVER_ARRIVED',
  RIDE_STARTED = 'RIDE_STARTED',
  RIDE_COMPLETED = 'RIDE_COMPLETED',
  RIDE_CANCELLED_BY_DRIVER = 'RIDE_CANCELLED_BY_DRIVER',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  PROMO_CODE = 'PROMO_CODE',
  BROADCAST = 'BROADCAST',
}

export interface NotificationData {
  type: NotificationType;
  rideId?: string;
  driverName?: string;
  vehicleNumber?: string;
  otp?: string;
  fare?: string;
  [key: string]: string | undefined;
}

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  data: NotificationData;
  read: boolean;
  createdAt: string;
}

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

class NotificationService {
  private pushToken: string | null = null;
  private notificationListener: Notifications.Subscription | null = null;
  private responseListener: Notifications.Subscription | null = null;
  private onNotificationReceived: ((notification: Notifications.Notification) => void) | null = null;
  private onNotificationResponse: ((response: Notifications.NotificationResponse) => void) | null = null;

  /**
   * Initialize push notifications
   */
  async initialize(
    onReceived?: (notification: Notifications.Notification) => void,
    onResponse?: (response: Notifications.NotificationResponse) => void
  ): Promise<string | null> {
    this.onNotificationReceived = onReceived || null;
    this.onNotificationResponse = onResponse || null;

    // Request permissions
    const permissionGranted = await this.requestPermissions();
    if (!permissionGranted) {
      console.warn('Notification permissions not granted');
      return null;
    }

    // Get push token
    this.pushToken = await this.getPushToken();
    if (this.pushToken) {
      await this.registerTokenWithBackend();
    }

    // Set up listeners
    this.setupListeners();

    return this.pushToken;
  }

  /**
   * Request notification permissions
   */
  async requestPermissions(): Promise<boolean> {
    if (!Device.isDevice) {
      console.warn('Push notifications only work on physical devices');
      return false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Failed to get push token for push notification');
      return false;
    }

    return true;
  }

  /**
   * Get the Expo push token
   */
  async getPushToken(): Promise<string | null> {
    try {
      // For Android, set up notification channel
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4A90D9',
        });

        await Notifications.setNotificationChannelAsync('ride-updates', {
          name: 'Ride Updates',
          description: 'Notifications about your ride status',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4A90D9',
        });
      }

      // Push tokens require a real EAS project linked to an Expo account.
      // In Expo Go / dev builds without EAS, skip push token registration.
      const projectId = Constants.expoConfig?.extra?.eas?.projectId;
      if (!projectId) {
        console.log('Push token skipped: no EAS projectId');
        return null;
      }

      try {
        const token = await Notifications.getExpoPushTokenAsync({ projectId });
        console.log('Push token:', token.data);
        return token.data;
      } catch (tokenError) {
        // Expected in Expo Go — push tokens only work in standalone/dev builds
        console.log('Push token unavailable (expected in Expo Go)');
        return null;
      }
    } catch (error) {
      console.log('Notification setup skipped:', (error as Error).message);
      return null;
    }
  }

  /**
   * Register the push token with the backend
   */
  async registerTokenWithBackend(): Promise<void> {
    if (!this.pushToken) {
      return;
    }

    try {
      const authToken = await AsyncStorage.getItem('authToken');
      if (!authToken) {
        console.warn('No auth token, skipping push token registration');
        return;
      }

      const userDataStr = await AsyncStorage.getItem('userData');
      const userData = userDataStr ? JSON.parse(userDataStr) : null;
      const userId = userData?.id;

      if (!userId) {
        console.warn('No user ID, skipping push token registration');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/notifications/register-device`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          userId: userId,
          token: this.pushToken,
          platform: Platform.OS.toUpperCase(),
          deviceModel: Device.modelName,
          appVersion: Constants.expoConfig?.version || '1.0.0',
        }),
      });

      if (response.ok) {
        console.log('Push token registered with backend');
        await AsyncStorage.setItem('pushToken', this.pushToken);
      } else {
        console.error('Failed to register push token:', response.status);
      }
    } catch (error) {
      console.error('Failed to register push token with backend:', error);
    }
  }

  /**
   * Set up notification listeners
   */
  private setupListeners(): void {
    // Listener for notifications received while app is in foreground
    this.notificationListener = Notifications.addNotificationReceivedListener((notification) => {
      console.log('Notification received:', notification);
      if (this.onNotificationReceived) {
        this.onNotificationReceived(notification);
      }
    });

    // Listener for notification interactions
    this.responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
      console.log('Notification response:', response);
      if (this.onNotificationResponse) {
        this.onNotificationResponse(response);
      }
      this.handleNotificationResponse(response);
    });
  }

  /**
   * Handle notification tap
   */
  private handleNotificationResponse(response: Notifications.NotificationResponse): void {
    const data = response.notification.request.content.data as NotificationData;

    switch (data.type) {
      case NotificationType.DRIVER_ASSIGNED:
      case NotificationType.DRIVER_ARRIVED:
      case NotificationType.RIDE_STARTED:
        // Navigate to ride tracking screen
        // navigation.navigate('RideTracking', { rideId: data.rideId });
        console.log('Navigate to ride tracking:', data.rideId);
        break;

      case NotificationType.RIDE_COMPLETED:
        // Navigate to ride summary/rating screen
        // navigation.navigate('RideSummary', { rideId: data.rideId });
        console.log('Navigate to ride summary:', data.rideId);
        break;

      case NotificationType.PROMO_CODE:
        // Navigate to promo screen
        // navigation.navigate('Promos');
        console.log('Navigate to promos');
        break;

      default:
        console.log('Unknown notification type:', data.type);
    }
  }

  /**
   * Get user notifications from backend
   */
  async getNotifications(page = 0, size = 20): Promise<PushNotification[]> {
    try {
      const authToken = await AsyncStorage.getItem('authToken');
      const userDataStr = await AsyncStorage.getItem('userData');
      const userData = userDataStr ? JSON.parse(userDataStr) : null;
      const userId = userData?.id;

      if (!authToken || !userId) {
        return [];
      }

      const response = await fetch(
        `${API_BASE_URL}/notifications/user/${userId}?page=${page}&size=${size}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        return data.content || [];
      }

      return [];
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      return [];
    }
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(): Promise<number> {
    try {
      const authToken = await AsyncStorage.getItem('authToken');
      const userDataStr = await AsyncStorage.getItem('userData');
      const userData = userDataStr ? JSON.parse(userDataStr) : null;
      const userId = userData?.id;

      if (!authToken || !userId) {
        return 0;
      }

      const response = await fetch(`${API_BASE_URL}/notifications/user/${userId}/unread/count`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        return data.count || 0;
      }

      return 0;
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
      return 0;
    }
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(notificationId: string): Promise<void> {
    try {
      const authToken = await AsyncStorage.getItem('authToken');
      if (!authToken) return;

      await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }

  /**
   * Schedule a local notification
   */
  async scheduleLocalNotification(
    title: string,
    body: string,
    data?: NotificationData,
    trigger?: Notifications.NotificationTriggerInput
  ): Promise<string> {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: data as Record<string, unknown>,
        sound: true,
      },
      trigger: trigger || null,
    });
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllScheduledNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  /**
   * Update badge count
   */
  async setBadgeCount(count: number): Promise<void> {
    await Notifications.setBadgeCountAsync(count);
  }

  /**
   * Clean up listeners
   */
  cleanup(): void {
    if (this.notificationListener) {
      this.notificationListener.remove();
    }
    if (this.responseListener) {
      this.responseListener.remove();
    }
  }

  /**
   * Unregister device from push notifications
   */
  async unregister(): Promise<void> {
    try {
      const token = await AsyncStorage.getItem('pushToken');
      if (token) {
        const authToken = await AsyncStorage.getItem('authToken');
        if (authToken) {
          await fetch(`${API_BASE_URL}/notifications/unregister-device?token=${token}`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          });
        }
        await AsyncStorage.removeItem('pushToken');
      }
    } catch (error) {
      console.error('Failed to unregister device:', error);
    }
  }
}

export const notificationService = new NotificationService();
export default notificationService;
