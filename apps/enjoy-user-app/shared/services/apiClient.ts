import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('accessToken');
    }
    return Promise.reject(error);
  }
);

// API helper methods
export const api = {
  // Rides
  createRide: (data: unknown) => apiClient.post('/rides', data),
  createMultiStopRide: (data: unknown) => apiClient.post('/rides/multi-stop', data),
  cancelRide: (rideId: number, _reason?: string) => apiClient.post(`/rides/${rideId}/cancel`),

  // Pool rides
  searchPools: (params: unknown) => apiClient.get('/pool-rides/search', { params }),
  joinPool: (poolId: number, data?: unknown) => apiClient.post(`/pool-rides/${poolId}/join`, data),
  createPoolRide: (data: unknown) => apiClient.post('/pool-rides', data),
  getPoolRide: (rideId: number, _params?: unknown) => apiClient.get(`/pool-rides/${rideId}`),

  // Corporate
  getCorporateEmployee: () => apiClient.get('/corporate/employee'),
  validateCorporateRide: (data: unknown) => apiClient.post('/corporate/validate-ride', data),

  // Loyalty
  getLoyaltyStatus: () => apiClient.get('/loyalty/status'),
  getLoyaltyRewards: () => apiClient.get('/loyalty/rewards'),
  redeemReward: (rewardId: number) => apiClient.post(`/loyalty/rewards/${rewardId}/redeem`),
};

export default apiClient;
