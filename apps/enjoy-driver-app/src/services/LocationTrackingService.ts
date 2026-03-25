import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import Constants from 'expo-constants';
import { useAuthStore } from '../store/authStore';

const getDevWsUrl = () => {
  const debuggerHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (debuggerHost) return `http://${debuggerHost}:8085/ws/tracking`;
  return 'http://10.0.2.2:8085/ws/tracking';
};

const WS_URL = __DEV__
  ? getDevWsUrl()
  : 'https://api.enjoyride.com/ws/tracking';

const LOCATION_TASK_NAME = 'DRIVER_LOCATION_TRACKING';
const LOCATION_UPDATE_INTERVAL = 5000; // 5 seconds
const BATCH_SIZE = 5; // Send batch every 5 updates
const BATCH_TIMEOUT = 25000; // Or every 25 seconds

export interface LocationPoint {
  latitude: number;
  longitude: number;
  heading: number | null;
  speed: number | null;
  accuracy: number | null;
  timestamp: number;
}

export interface LocationUpdatePayload {
  driverId: string;
  latitude: number;
  longitude: number;
  heading: number | null;
  speed: number | null;
  accuracy: number | null;
  timestamp: string;
  activeRideId: string | null;
  isOnTrip: boolean;
}

export interface BatchLocationPayload {
  driverId: string;
  locations: LocationPoint[];
}

class LocationTrackingService {
  private client: Client | null = null;
  private isConnected: boolean = false;
  private locationBuffer: LocationPoint[] = [];
  private batchTimer: NodeJS.Timeout | null = null;
  private locationSubscription: Location.LocationSubscription | null = null;
  private activeRideId: string | null = null;
  private isOnTrip: boolean = false;
  private driverId: string | null = null;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;

  async initialize(driverId: string): Promise<void> {
    this.driverId = driverId;

    // Request location permissions
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    if (foregroundStatus !== 'granted') {
      throw new Error('Foreground location permission not granted');
    }

    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    if (backgroundStatus !== 'granted') {
      console.warn('Background location permission not granted - tracking may stop when app is backgrounded');
    }

    // Connect to WebSocket
    await this.connect();
  }

  private async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const accessToken = useAuthStore.getState().accessToken;

      this.client = new Client({
        webSocketFactory: () => new SockJS(WS_URL),
        connectHeaders: {
          Authorization: `Bearer ${accessToken}`,
        },
        debug: (str) => {
          if (__DEV__) {
            console.log('[LocationTracking STOMP]', str);
          }
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 10000,
        heartbeatOutgoing: 10000,
        onConnect: () => {
          console.log('[LocationTracking] WebSocket connected');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          resolve();
        },
        onDisconnect: () => {
          console.log('[LocationTracking] WebSocket disconnected');
          this.isConnected = false;
          this.handleDisconnect();
        },
        onStompError: (frame) => {
          console.error('[LocationTracking] STOMP error:', frame.headers.message);
          reject(new Error(frame.headers.message));
        },
        onWebSocketError: (event) => {
          console.error('[LocationTracking] WebSocket error:', event);
          this.handleDisconnect();
        },
      });

      this.client.activate();
    });
  }

  private handleDisconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`[LocationTracking] Reconnecting... attempt ${this.reconnectAttempts}`);
      setTimeout(() => this.connect(), 5000 * this.reconnectAttempts);
    } else {
      console.error('[LocationTracking] Max reconnection attempts reached');
    }
  }

  async startTracking(rideId?: string): Promise<void> {
    if (!this.driverId) {
      throw new Error('Service not initialized. Call initialize() first.');
    }

    this.activeRideId = rideId || null;
    this.isOnTrip = !!rideId;

    console.log('[LocationTracking] Starting location tracking', {
      driverId: this.driverId,
      rideId: this.activeRideId,
      isOnTrip: this.isOnTrip,
    });

    // Start foreground location tracking
    this.locationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: LOCATION_UPDATE_INTERVAL,
        distanceInterval: 10, // Update every 10 meters
      },
      (location) => this.handleLocationUpdate(location)
    );

    // Start batch timer
    this.startBatchTimer();
  }

  async stopTracking(): Promise<void> {
    console.log('[LocationTracking] Stopping location tracking');

    // Stop location subscription
    if (this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
    }

    // Stop batch timer
    this.stopBatchTimer();

    // Flush remaining locations
    if (this.locationBuffer.length > 0) {
      await this.flushLocationBuffer();
    }

    this.activeRideId = null;
    this.isOnTrip = false;
  }

  setActiveRide(rideId: string | null): void {
    this.activeRideId = rideId;
    this.isOnTrip = !!rideId;
  }

  private handleLocationUpdate(location: Location.LocationObject): void {
    const point: LocationPoint = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      heading: location.coords.heading,
      speed: location.coords.speed,
      accuracy: location.coords.accuracy,
      timestamp: location.timestamp,
    };

    // Add to buffer for batching
    this.locationBuffer.push(point);

    // If on active trip, also send immediate update
    if (this.isOnTrip && this.isConnected && this.client) {
      this.sendImmediateUpdate(point);
    }

    // Check if we should flush the batch
    if (this.locationBuffer.length >= BATCH_SIZE) {
      this.flushLocationBuffer();
    }
  }

  private sendImmediateUpdate(point: LocationPoint): void {
    if (!this.client || !this.isConnected || !this.driverId) {
      return;
    }

    const payload: LocationUpdatePayload = {
      driverId: this.driverId,
      latitude: point.latitude,
      longitude: point.longitude,
      heading: point.heading,
      speed: point.speed,
      accuracy: point.accuracy,
      timestamp: new Date(point.timestamp).toISOString(),
      activeRideId: this.activeRideId,
      isOnTrip: this.isOnTrip,
    };

    try {
      this.client.publish({
        destination: '/app/location/update',
        body: JSON.stringify(payload),
      });
    } catch (error) {
      console.error('[LocationTracking] Failed to send immediate update:', error);
    }
  }

  private async flushLocationBuffer(): Promise<void> {
    if (this.locationBuffer.length === 0 || !this.driverId) {
      return;
    }

    const locationsToSend = [...this.locationBuffer];
    this.locationBuffer = [];

    if (!this.isConnected || !this.client) {
      console.warn('[LocationTracking] Not connected, buffering locations');
      this.locationBuffer = [...locationsToSend, ...this.locationBuffer];
      return;
    }

    const payload: BatchLocationPayload = {
      driverId: this.driverId,
      locations: locationsToSend,
    };

    try {
      this.client.publish({
        destination: '/app/location/batch',
        body: JSON.stringify(payload),
      });
      console.log(`[LocationTracking] Sent batch of ${locationsToSend.length} locations`);
    } catch (error) {
      console.error('[LocationTracking] Failed to send batch:', error);
      // Re-add to buffer for retry
      this.locationBuffer = [...locationsToSend, ...this.locationBuffer];
    }
  }

  private startBatchTimer(): void {
    this.stopBatchTimer();
    this.batchTimer = setInterval(() => {
      if (this.locationBuffer.length > 0) {
        this.flushLocationBuffer();
      }
    }, BATCH_TIMEOUT);
  }

  private stopBatchTimer(): void {
    if (this.batchTimer) {
      clearInterval(this.batchTimer);
      this.batchTimer = null;
    }
  }

  async disconnect(): Promise<void> {
    await this.stopTracking();

    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }

    this.isConnected = false;
    this.driverId = null;
  }

  isTrackingActive(): boolean {
    return !!this.locationSubscription;
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }
}

// Singleton instance
export const locationTrackingService = new LocationTrackingService();

// Hook for React components
export function useLocationTracking() {
  const initialize = async (driverId: string) => {
    await locationTrackingService.initialize(driverId);
  };

  const startTracking = async (rideId?: string) => {
    await locationTrackingService.startTracking(rideId);
  };

  const stopTracking = async () => {
    await locationTrackingService.stopTracking();
  };

  const setActiveRide = (rideId: string | null) => {
    locationTrackingService.setActiveRide(rideId);
  };

  const disconnect = async () => {
    await locationTrackingService.disconnect();
  };

  const isConnected = () => {
    return locationTrackingService.getConnectionStatus();
  };

  const isTracking = () => {
    return locationTrackingService.isTrackingActive();
  };

  return {
    initialize,
    startTracking,
    stopTracking,
    setActiveRide,
    disconnect,
    isConnected,
    isTracking,
  };
}

export default locationTrackingService;
