import { useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import RootNavigator from './src/navigation/RootNavigator';
import notificationService, {
  NotificationType,
  RideRequestNotification
} from './src/services/notificationService';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

export default function App() {
  const navigationRef = useRef<NavigationContainerRef<any>>(null);
  const [pendingRideRequest, setPendingRideRequest] = useState<RideRequestNotification | null>(null);

  useEffect(() => {
    // Initialize push notifications for driver
    const initNotifications = async () => {
      await notificationService.initialize(
        // Handle new ride request
        (rideRequest) => {
          console.log('New ride request received:', rideRequest);
          setPendingRideRequest(rideRequest);

          // Navigate to ride request screen
          if (navigationRef.current) {
            navigationRef.current.navigate('RideRequest', {
              rideId: rideRequest.rideId,
              pickup: rideRequest.pickupAddress,
              drop: rideRequest.dropAddress,
              fare: rideRequest.fare,
            });
          }
        },
        // Handle other notifications received in foreground
        (notification) => {
          console.log('Foreground notification:', notification.request.content);
        },
        // Handle notification tap
        (response) => {
          const data = response.notification.request.content.data;
          handleNotificationNavigation(data);
        }
      );
    };

    initNotifications();

    // Cleanup on unmount
    return () => {
      notificationService.cleanup();
    };
  }, []);

  const handleNotificationNavigation = (data: any) => {
    if (!navigationRef.current) return;

    switch (data.type) {
      case NotificationType.NEW_RIDE_REQUEST:
        navigationRef.current.navigate('RideRequest', {
          rideId: data.rideId,
          pickup: data.pickupAddress,
          drop: data.dropAddress,
          fare: data.fare,
        });
        break;
      case NotificationType.EARNINGS_SUMMARY:
      case NotificationType.PAYMENT_RECEIVED:
      case NotificationType.INCENTIVE_EARNED:
        navigationRef.current.navigate('Earnings');
        break;
      default:
        break;
    }
  };

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer ref={navigationRef}>
          <StatusBar style="auto" />
          <RootNavigator />
        </NavigationContainer>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
