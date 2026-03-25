import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface RideRecord {
  id: string;
  pickupAddress: string;
  dropAddress: string;
  pickupLat: number;
  pickupLng: number;
  dropLat: number;
  dropLng: number;
  vehicleType: string;
  fare: number;
  distance: number;
  status: 'BOOKED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'SCHEDULED';
  paymentMethod: string;
  createdAt: string;
  isPool?: boolean;
  isBusinessRide?: boolean;
  riderName?: string;
  riderPhone?: string;
}

interface RideState {
  rides: RideRecord[];
  addRide: (ride: RideRecord) => void;
  updateRideStatus: (id: string, status: RideRecord['status']) => void;
  clearRides: () => void;
}

export const useRideStore = create<RideState>()(
  persist(
    (set) => ({
      rides: [],
      addRide: (ride) =>
        set((state) => ({
          rides: [ride, ...state.rides],
        })),
      updateRideStatus: (id, status) =>
        set((state) => ({
          rides: state.rides.map((r) =>
            r.id === id ? { ...r, status } : r
          ),
        })),
      clearRides: () => set({ rides: [] }),
    }),
    {
      name: 'ride-history-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
