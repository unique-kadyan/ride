import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Alert } from 'react-native';

interface Location {
  latitude: number;
  longitude: number;
}

interface LocationValidationContextType {
  isValidating: boolean;
  setIsValidating: (value: boolean) => void;
  validationError: string | null;
  setValidationError: (error: string | null) => void;
  validateLocation: (lat: number, lng: number) => Promise<boolean>;
  // Additional properties used by screens
  location: Location | null;
  isLoading: boolean;
  isMocked: boolean;
  networkType: string;
  validateLocationForAction: () => Promise<boolean>;
  showSpoofingAlert: (message?: string) => void;
}

const LocationValidationContext = createContext<LocationValidationContextType | undefined>(undefined);

export function LocationValidationProvider({ children }: { children: ReactNode }) {
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [location, setLocation] = useState<Location | null>({ latitude: 0, longitude: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [isMocked, setIsMocked] = useState(false);
  const [networkType, setNetworkType] = useState('wifi');

  const validateLocation = async (_lat: number, _lng: number): Promise<boolean> => {
    setIsValidating(true);
    setValidationError(null);
    try {
      return true;
    } catch {
      setValidationError('Failed to validate location');
      return false;
    } finally {
      setIsValidating(false);
    }
  };

  const validateLocationForAction = async (): Promise<boolean> => {
    if (!location) return false;
    return validateLocation(location.latitude, location.longitude);
  };

  const showSpoofingAlert = (message?: string) => {
    Alert.alert('Warning', message || validationError || 'Location validation failed');
  };

  return (
    <LocationValidationContext.Provider
      value={{
        isValidating,
        setIsValidating,
        validationError,
        setValidationError,
        validateLocation,
        location,
        isLoading,
        isMocked,
        networkType,
        validateLocationForAction,
        showSpoofingAlert,
      }}
    >
      {children}
    </LocationValidationContext.Provider>
  );
}

export function useLocationValidation() {
  const context = useContext(LocationValidationContext);
  if (!context) {
    throw new Error('useLocationValidation must be used within a LocationValidationProvider');
  }
  return context;
}

export default LocationValidationContext;
