import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Driver {
  id: number;
  phone: string;
  name: string | null;
  kycStatus: string;
  subscriptionType: string;
  isOnline: boolean;
}

interface AuthState {
  driver: Driver | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isNewDriver: boolean;
  login: (driver: Driver, accessToken: string, refreshToken: string, isNewDriver: boolean) => void;
  logout: () => void;
  updateDriver: (driver: Partial<Driver>) => void;
  setOnlineStatus: (isOnline: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      driver: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isNewDriver: false,
      login: (driver, accessToken, refreshToken, isNewDriver) =>
        set({ driver, accessToken, refreshToken, isAuthenticated: true, isNewDriver }),
      logout: () =>
        set({
          driver: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isNewDriver: false,
        }),
      updateDriver: (driverData) =>
        set((state) => ({
          driver: state.driver ? { ...state.driver, ...driverData } : null,
        })),
      setOnlineStatus: (isOnline) =>
        set((state) => ({
          driver: state.driver ? { ...state.driver, isOnline } : null,
        })),
    }),
    {
      name: 'driver-auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
