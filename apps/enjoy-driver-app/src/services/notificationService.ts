import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform, Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const getDevBaseUrl = () => {
  const debuggerHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (debuggerHost) return `http://${debuggerHost}:8080/api`;
  return 'http://localhost:8080/api';
};

const API_BASE_URL = __DEV__
  ? getDevBaseUrl()
  : 'https://api.rideenjoy.com/api';

// Notification types from backend
export enum NotificationType {
  NEW_RIDE_REQUEST = 'NEW_RIDE_REQUEST',
  RIDE_CANCELLED_BY_USER = 'RIDE_CANCELLED_BY_USER',
  RIDE_REMINDER = 'RIDE_REMINDER',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  EARNINGS_SUMMARY = 'EARNINGS_SUMMARY',
  INCENTIVE_EARNED = 'INCENTIVE_EARNED',
  BROADCAST = 'BROADCAST',
}

export interface RideRequestNotification {
  rideId: string;
  pickupAddress: string;
  dropAddress: string;
  fare: string;
  distance?: string;
  userId: string;
  vehicleType: string;
}

export interface NotificationData {
  type: NotificationType;
  rideId?: string;
  pickupAddress?: string;
  dropAddress?: string;
  fare?: string;
  amount?: string;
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

// Callbacks for ride request handling
type RideRequestCallback = (request: RideRequestNotification) => void;

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const data = notification.request.content.data as NotificationData;

    // For new ride requests, always show prominently
    if (data.type === NotificationType.NEW_RIDE_REQUEST) {
      return {
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
        priority: Notifications.AndroidNotificationPriority.MAX,
      };
    }

    return {
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    };
  },
});

class DriverNotificationService {
  private pushToken: string | null = null;
  private notificationListener: Notifications.Subscription | null = null;
  private responseListener: Notifications.Subscription | null = null;
  private onRideRequest: RideRequestCallback | null = null;
  private onNotificationReceived: ((notification: Notifications.Notification) => void) | null = null;
  private onNotificationResponse: ((response: Notifications.NotificationResponse) => void) | null = null;

  /**
   * Initialize push notifications for driver app
   */
  async initialize(
    onRideRequest?: RideRequestCallback,
    onReceived?: (notification: Notifications.Notification) => void,
    onResponse?: (response: Notifications.NotificationResponse) => void
  ): Promise<string | null> {
    this.onRideRequest = onRideRequest || null;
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
      // For Android, set up notification channels
      if (Platform.OS === 'android') {
        // Channel for ride requests - highest priority
        await Notifications.setNotificationChannelAsync('ride-requests', {
          name: 'Ride Requests',
          description: 'New ride request notifications',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 500, 200, 500],
          lightColor: '#FF6B00',
          enableVibrate: true,
          enableLights: true,
          sound: 'ride_request.wav', // Custom sound file
        });

        // Channel for earnings
        await Notifications.setNotificationChannelAsync('earnings', {
          name: 'Earnings',
          description: 'Payment and earnings notifications',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4CAF50',
        });

        // Default channel
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default',
          importance: Notifications.AndroidImportance.DEFAULT,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4A90D9',
        });
      }

      const projectId = Constants.expoConfig?.extra?.eas?.projectId;
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: projectId,
      });

      console.log('Driver push token:', token.data);
      return token.data;
    } catch (error) {
      console.error('Failed to get push token:', error);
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

      const driverDataStr = await AsyncStorage.getItem('driverData');
      const driverData = driverDataStr ? JSON.parse(driverDataStr) : null;
      const driverId = driverData?.id;

      if (!driverId) {
        console.warn('No driver ID, skipping push token registration');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/notifications/register-device`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          userId: driverId,
          token: this.pushToken,
          platform: Platform.OS.toUpperCase(),
          deviceModel: Device.modelName,
          appVersion: Constants.expoConfig?.version || '1.0.0',
        }),
      });

      if (response.ok) {
        console.log('Driver push token registered with backend');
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
      console.log('Driver notification received:', notification);

      const data = notification.request.content.data as NotificationData;

      // Handle new ride request specially
      if (data.type === NotificationType.NEW_RIDE_REQUEST && this.onRideRequest) {
        // Vibrate pattern for ride request
        Vibration.vibrate([0, 500, 200, 500, 200, 500]);

        const rideRequest: RideRequestNotification = {
          rideId: data.rideId || '',
          pickupAddress: data.pickupAddress || '',
          dropAddress: data.dropAddress || '',
          fare: data.fare || '0',
          distance: data.distance,
          userId: data.userId || '',
          vehicleType: data.vehicleType || '',
        };

        this.onRideRequest(rideRequest);
      }

      if (this.onNotificationReceived) {
        this.onNotificationReceived(notification);
      }
    });

    // Listener for notification interactions
    this.responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
      console.log('Driver notification response:', response);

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
      case NotificationType.NEW_RIDE_REQUEST:
        // Navigate to ride request screen
        // navigation.navigate('RideRequest', { rideId: data.rideId });
        console.log('Navigate to ride request:', data.rideId);
        break;

      case NotificationType.EARNINGS_SUMMARY:
      case NotificationType.PAYMENT_RECEIVED:
      case NotificationType.INCENTIVE_EARNED:
        // Navigate to earnings screen
        // navigation.navigate('Earnings');
        console.log('Navigate to earnings');
        break;

      default:
        console.log('Unknown notification type:', data.type);
    }
  }

  /**
   * Get driver notifications from backend
   */
  async getNotifications(page = 0, size = 20): Promise<PushNotification[]> {
    try {
      const authToken = await AsyncStorage.getItem('authToken');
      const driverDataStr = await AsyncStorage.getItem('driverData');
      const driverData = driverDataStr ? JSON.parse(driverDataStr) : null;
      const driverId = driverData?.id;

      if (!authToken || !driverId) {
        return [];
      }

      const response = await fetch(
        `${API_BASE_URL}/notifications/user/${driverId}?page=${page}&size=${size}`,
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
      const driverDataStr = await AsyncStorage.getItem('driverData');
      const driverData = driverDataStr ? JSON.parse(driverDataStr) : null;
      const driverId = driverData?.id;

      if (!authToken || !driverId) {
        return 0;
      }

      const response = await fetch(`${API_BASE_URL}/notifications/user/${driverId}/unread/count`, {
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
    Vibration.cancel();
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

export const notificationService = new DriverNotificationService();
export default notificationService;
