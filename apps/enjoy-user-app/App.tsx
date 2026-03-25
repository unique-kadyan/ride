import { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import RootNavigator from './src/navigation/RootNavigator';
import notificationService, { NotificationType } from './src/services/notificationService';
import { LocationValidationProvider } from './shared/context/LocationValidationContext';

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

  useEffect(() => {
    // Initialize push notifications
    const initNotifications = async () => {
      try {
      await notificationService.initialize(
        // Handle notification received in foreground
        (notification) => {
          console.log('Foreground notification:', notification.request.content);
        },
        // Handle notification tap
        (response) => {
          const data = response.notification.request.content.data;
          handleNotificationNavigation(data);
        }
      );
      } catch (e) {
        console.warn('Notifications init skipped (not supported in Expo Go):', e);
      }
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
      case NotificationType.DRIVER_ASSIGNED:
      case NotificationType.DRIVER_ARRIVED:
      case NotificationType.RIDE_STARTED:
        navigationRef.current.navigate('RideTracking', { rideId: data.rideId });
        break;
      case NotificationType.RIDE_COMPLETED:
        navigationRef.current.navigate('RideSummary', { rideId: data.rideId });
        break;
      case NotificationType.PROMO_CODE:
        navigationRef.current.navigate('Promos');
        break;
      default:
        break;
    }
  };

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <LocationValidationProvider>
          <NavigationContainer ref={navigationRef}>
            <StatusBar style="auto" />
            <RootNavigator />
          </NavigationContainer>
        </LocationValidationProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
