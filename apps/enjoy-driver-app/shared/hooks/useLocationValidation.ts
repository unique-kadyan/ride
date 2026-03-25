import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import NetInfo, { NetInfoStateType } from '@react-native-community/netinfo';

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  timestamp: number;
}

interface NetworkInfo {
  type: 'WIFI' | 'MOBILE' | 'UNKNOWN';
  isConnected: boolean;
}

interface LocationValidationState {
  location: LocationData | null;
  network: NetworkInfo;
  isLoading: boolean;
  error: string | null;
  isMocked: boolean;
}

interface LocationHeaders {
  'X-GPS-Latitude': string;
  'X-GPS-Longitude': string;
  'X-Network-Type': string;
  'X-Location-Accuracy': string;
  'X-Location-Timestamp': string;
}

/**
 * Hook for location validation and GPS spoofing detection
 * Provides location data with network type for anti-spoofing headers
 */
export function useLocationValidation() {
  const [state, setState] = useState<LocationValidationState>({
    location: null,
    network: { type: 'UNKNOWN', isConnected: false },
    isLoading: true,
    error: null,
    isMocked: false,
  });

  // Check if location might be mocked (client-side heuristic)
  const detectMockedLocation = useCallback((location: Location.LocationObject): boolean => {
    // Check if the location provider indicates mock
    if (location.mocked) {
      return true;
    }

    // Heuristic: extremely high accuracy on cellular might indicate spoofing
    // Real GPS typically has 3-20m accuracy, mocked often shows perfect accuracy
    if (location.coords.accuracy !== null && location.coords.accuracy < 1) {
      return true;
    }

    return false;
  }, []);

  // Get current network type
  const updateNetworkInfo = useCallback(async () => {
    try {
      const netInfo = await NetInfo.fetch();
      let type: 'WIFI' | 'MOBILE' | 'UNKNOWN' = 'UNKNOWN';

      if (netInfo.type === NetInfoStateType.wifi) {
        type = 'WIFI';
      } else if (
        netInfo.type === NetInfoStateType.cellular ||
        netInfo.type === NetInfoStateType.other
      ) {
        type = 'MOBILE';
      }

      setState(prev => ({
        ...prev,
        network: {
          type,
          isConnected: netInfo.isConnected ?? false,
        },
      }));
    } catch (error) {
      console.warn('Failed to get network info:', error);
    }
  }, []);

  // Request and get current location
  const getCurrentLocation = useCallback(async (): Promise<LocationData | null> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      // Request permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: 'Location permission denied',
        }));
        return null;
      }

      // Get current position with high accuracy
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const isMocked = detectMockedLocation(location);

      const locationData: LocationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: location.timestamp,
      };

      setState(prev => ({
        ...prev,
        location: locationData,
        isLoading: false,
        isMocked,
        error: isMocked ? 'Possible GPS spoofing detected' : null,
      }));

      return locationData;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get location';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      return null;
    }
  }, [detectMockedLocation]);

  // Get headers for API requests
  const getLocationHeaders = useCallback(async (): Promise<LocationHeaders | null> => {
    const location = await getCurrentLocation();
    await updateNetworkInfo();

    if (!location) {
      return null;
    }

    return {
      'X-GPS-Latitude': location.latitude.toString(),
      'X-GPS-Longitude': location.longitude.toString(),
      'X-Network-Type': state.network.type,
      'X-Location-Accuracy': (location.accuracy ?? 0).toString(),
      'X-Location-Timestamp': location.timestamp.toString(),
    };
  }, [getCurrentLocation, updateNetworkInfo, state.network.type]);

  // Watch for location changes
  const startLocationWatch = useCallback(async (
    onLocationChange: (location: LocationData) => void,
    interval: number = 5000
  ) => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return null;
    }

    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: interval,
        distanceInterval: 10, // meters
      },
      (location) => {
        const isMocked = detectMockedLocation(location);

        const locationData: LocationData = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy,
          timestamp: location.timestamp,
        };

        setState(prev => ({
          ...prev,
          location: locationData,
          isMocked,
        }));

        if (!isMocked) {
          onLocationChange(locationData);
        }
      }
    );

    return subscription;
  }, [detectMockedLocation]);

  // Initialize network listener
  useEffect(() => {
    updateNetworkInfo();

    const unsubscribe = NetInfo.addEventListener((netInfo) => {
      let type: 'WIFI' | 'MOBILE' | 'UNKNOWN' = 'UNKNOWN';

      if (netInfo.type === NetInfoStateType.wifi) {
        type = 'WIFI';
      } else if (
        netInfo.type === NetInfoStateType.cellular ||
        netInfo.type === NetInfoStateType.other
      ) {
        type = 'MOBILE';
      }

      setState(prev => ({
        ...prev,
        network: {
          type,
          isConnected: netInfo.isConnected ?? false,
        },
      }));
    });

    return () => unsubscribe();
  }, [updateNetworkInfo]);

  // Get initial location on mount
  useEffect(() => {
    getCurrentLocation();
  }, []);

  return {
    ...state,
    getCurrentLocation,
    getLocationHeaders,
    startLocationWatch,
    refreshLocation: getCurrentLocation,
  };
}

export type { LocationData, NetworkInfo, LocationHeaders, LocationValidationState };
