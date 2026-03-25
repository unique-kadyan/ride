import React, { createContext, useContext, useState, ReactNode } from 'react';

interface LocationValidationContextType {
  isValidating: boolean;
  setIsValidating: (value: boolean) => void;
  validationError: string | null;
  setValidationError: (error: string | null) => void;
  validateLocation: (lat: number, lng: number) => Promise<boolean>;
}

const LocationValidationContext = createContext<LocationValidationContextType | undefined>(undefined);

export function LocationValidationProvider({ children }: { children: ReactNode }) {
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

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

  return (
    <LocationValidationContext.Provider
      value={{
        isValidating,
        setIsValidating,
        validationError,
        setValidationError,
        validateLocation,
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
