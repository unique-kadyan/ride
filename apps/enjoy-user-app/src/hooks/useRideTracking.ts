import { useState, useEffect, useCallback, useRef } from 'react';
import { Client, IMessage } from '@stomp/stompjs';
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

export interface DriverLocation {
  driverId: string;
  latitude: number;
  longitude: number;
  heading: number | null;
  speed: number | null;
  timestamp: string;
  activeRideId: string | null;
  etaSeconds: number | null;
}

export interface RideTracking {
  rideId: string;
  driverId: string;
  driverName: string;
  driverPhoto: string | null;
  vehicleNumber: string;
  vehicleModel: string;
  driverRating: number;
  driverLatitude: number;
  driverLongitude: number;
  driverHeading: number | null;
  pickupLatitude: number;
  pickupLongitude: number;
  pickupAddress?: string;
  dropLatitude: number;
  dropLongitude: number;
  dropAddress?: string;
  etaSeconds: number | null;
  rideStatus: string;
  lastUpdated: string;
}

export interface RideStatusUpdate {
  rideId: string;
  status: string;
  timestamp: string;
}

interface UseRideTrackingOptions {
  rideId: string;
  onLocationUpdate?: (location: DriverLocation) => void;
  onTrackingUpdate?: (tracking: RideTracking) => void;
  onStatusUpdate?: (status: RideStatusUpdate) => void;
  onConnectionChange?: (connected: boolean) => void;
  onError?: (error: Error) => void;
}

interface UseRideTrackingResult {
  isConnected: boolean;
  driverLocation: DriverLocation | null;
  rideTracking: RideTracking | null;
  rideStatus: string | null;
  etaSeconds: number | null;
  etaFormatted: string;
  connect: () => void;
  disconnect: () => void;
  error: Error | null;
}

export function useRideTracking({
  rideId,
  onLocationUpdate,
  onTrackingUpdate,
  onStatusUpdate,
  onConnectionChange,
  onError,
}: UseRideTrackingOptions): UseRideTrackingResult {
  const [isConnected, setIsConnected] = useState(false);
  const [driverLocation, setDriverLocation] = useState<DriverLocation | null>(null);
  const [rideTracking, setRideTracking] = useState<RideTracking | null>(null);
  const [rideStatus, setRideStatus] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const clientRef = useRef<Client | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { accessToken } = useAuthStore();

  const formatEta = useCallback((seconds: number | null): string => {
    if (seconds === null || seconds <= 0) {
      return 'Calculating...';
    }

    if (seconds < 60) {
      return 'Less than a minute';
    }

    const minutes = Math.round(seconds / 60);
    if (minutes === 1) {
      return '1 min';
    }
    if (minutes < 60) {
      return `${minutes} mins`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMins = minutes % 60;
    if (remainingMins === 0) {
      return `${hours} hr${hours > 1 ? 's' : ''}`;
    }
    return `${hours} hr${hours > 1 ? 's' : ''} ${remainingMins} min${remainingMins > 1 ? 's' : ''}`;
  }, []);

  const connect = useCallback(() => {
    if (clientRef.current?.active) {
      return;
    }

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
      debug: (str) => {
        if (__DEV__) {
          console.log('[STOMP]', str);
        }
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        console.log('[RideTracking] Connected to WebSocket');
        setIsConnected(true);
        setError(null);
        onConnectionChange?.(true);

        // Subscribe to ride tracking updates
        client.subscribe(`/topic/ride/${rideId}/tracking`, (message: IMessage) => {
          try {
            const tracking: RideTracking = JSON.parse(message.body);
            setRideTracking(tracking);
            setRideStatus(tracking.rideStatus);
            onTrackingUpdate?.(tracking);
          } catch (e) {
            console.error('[RideTracking] Error parsing tracking update:', e);
          }
        });

        // Subscribe to driver location updates
        client.subscribe(`/topic/ride/${rideId}/location`, (message: IMessage) => {
          try {
            const location: DriverLocation = JSON.parse(message.body);
            setDriverLocation(location);
            onLocationUpdate?.(location);
          } catch (e) {
            console.error('[RideTracking] Error parsing location update:', e);
          }
        });

        // Subscribe to ride status updates
        client.subscribe(`/topic/ride/${rideId}/status`, (message: IMessage) => {
          try {
            const statusUpdate: RideStatusUpdate = JSON.parse(message.body);
            setRideStatus(statusUpdate.status);
            onStatusUpdate?.(statusUpdate);
          } catch (e) {
            console.error('[RideTracking] Error parsing status update:', e);
          }
        });
      },
      onDisconnect: () => {
        console.log('[RideTracking] Disconnected from WebSocket');
        setIsConnected(false);
        onConnectionChange?.(false);
      },
      onStompError: (frame) => {
        console.error('[RideTracking] STOMP error:', frame.headers.message);
        const stompError = new Error(frame.headers.message || 'STOMP connection error');
        setError(stompError);
        onError?.(stompError);
      },
      onWebSocketError: (event) => {
        console.error('[RideTracking] WebSocket error:', event);
        const wsError = new Error('WebSocket connection error');
        setError(wsError);
        onError?.(wsError);
      },
    });

    clientRef.current = client;
    client.activate();
  }, [rideId, accessToken, onLocationUpdate, onTrackingUpdate, onStatusUpdate, onConnectionChange, onError]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (clientRef.current) {
      clientRef.current.deactivate();
      clientRef.current = null;
    }

    setIsConnected(false);
    setDriverLocation(null);
    setRideTracking(null);
  }, []);

  // Auto-connect on mount
  useEffect(() => {
    if (rideId && accessToken) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [rideId, accessToken, connect, disconnect]);

  const etaSeconds = rideTracking?.etaSeconds ?? driverLocation?.etaSeconds ?? null;

  return {
    isConnected,
    driverLocation,
    rideTracking,
    rideStatus,
    etaSeconds,
    etaFormatted: formatEta(etaSeconds),
    connect,
    disconnect,
    error,
  };
}

export default useRideTracking;
