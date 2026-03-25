import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../navigation/MainNavigator';
import apiClient from '../../../shared/services/apiClient';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

interface ScheduledRide {
  id: number;
  status: string;
  vehicleType: string;
  pickupAddress: string;
  dropAddress: string;
  scheduledPickupTime: string;
  estimatedFare: number;
  scheduledRidePremium: number;
  createdAt: string;
}

const vehicleIcons: Record<string, string> = {
  MINI: '🚗',
  SEDAN: '🚙',
  SUV: '🚐',
  PREMIUM: '✨',
  AUTO: '🛺',
  BIKE: '🏍️',
};

export default function ScheduledRidesScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [rides, setRides] = useState<ScheduledRide[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchScheduledRides = useCallback(async () => {
    try {
      const response = await apiClient.get('/api/rides/user/1/scheduled'); // userId would come from auth
      setRides(response.data);
    } catch (error) {
      // Expected when booking service isn't running
      console.log('Scheduled rides unavailable (backend not running)');
      setRides([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchScheduledRides();
    }, [fetchScheduledRides])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchScheduledRides();
  };

  const handleCancelRide = (ride: ScheduledRide) => {
    const scheduledTime = new Date(ride.scheduledPickupTime);
    const now = new Date();
    const hoursUntilPickup = (scheduledTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    let message = 'Are you sure you want to cancel this scheduled ride?';
    if (hoursUntilPickup < 1) {
      message = 'This ride is scheduled within the next hour. Cancellation may incur a fee. Are you sure?';
    }

    Alert.alert(
      'Cancel Ride',
      message,
      [
        { text: 'Keep Ride', style: 'cancel' },
        {
          text: 'Cancel Ride',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiClient.delete(`/api/rides/${ride.id}/scheduled`, {
                params: { reason: 'User cancelled' },
              });
              Alert.alert('Ride Cancelled', 'Your scheduled ride has been cancelled.');
              fetchScheduledRides();
            } catch (error: any) {
              Alert.alert(
                'Cancellation Failed',
                error.response?.data?.message || 'Unable to cancel ride. Please try again.'
              );
            }
          },
        },
      ]
    );
  };

  const formatScheduledTime = (isoString: string) => {
    const date = new Date(isoString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let dateStr;
    if (date.toDateString() === today.toDateString()) {
      dateStr = 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      dateStr = 'Tomorrow';
    } else {
      dateStr = date.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      });
    }

    const timeStr = date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    return { dateStr, timeStr };
  };

  const getTimeUntilPickup = (isoString: string) => {
    const scheduledTime = new Date(isoString);
    const now = new Date();
    const diffMs = scheduledTime.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffMs < 0) {
      return 'Past due';
    } else if (diffHours > 24) {
      const days = Math.floor(diffHours / 24);
      return `In ${days} day${days > 1 ? 's' : ''}`;
    } else if (diffHours > 0) {
      return `In ${diffHours}h ${diffMins}m`;
    } else {
      return `In ${diffMins} mins`;
    }
  };

  const renderRideCard = ({ item }: { item: ScheduledRide }) => {
    const { dateStr, timeStr } = formatScheduledTime(item.scheduledPickupTime);
    const timeUntil = getTimeUntilPickup(item.scheduledPickupTime);
    const isUrgent = getTimeUntilPickup(item.scheduledPickupTime).includes('mins') ||
                     getTimeUntilPickup(item.scheduledPickupTime).includes('1h');

    return (
      <View style={[styles.rideCard, isUrgent && styles.rideCardUrgent]}>
        <View style={styles.rideHeader}>
          <View style={styles.vehicleBadge}>
            <Text style={styles.vehicleIcon}>{vehicleIcons[item.vehicleType] || '🚗'}</Text>
            <Text style={styles.vehicleType}>{item.vehicleType}</Text>
          </View>
          <View style={[styles.timeBadge, isUrgent && styles.timeBadgeUrgent]}>
            <Text style={[styles.timeUntil, isUrgent && styles.timeUntilUrgent]}>{timeUntil}</Text>
          </View>
        </View>

        <View style={styles.scheduleInfo}>
          <Text style={styles.scheduleDate}>{dateStr}</Text>
          <Text style={styles.scheduleTime}>{timeStr}</Text>
        </View>

        <View style={styles.locationSection}>
          <View style={styles.locationRow}>
            <View style={styles.pickupDot} />
            <Text style={styles.locationText} numberOfLines={1}>{item.pickupAddress}</Text>
          </View>
          <View style={styles.locationConnector} />
          <View style={styles.locationRow}>
            <View style={styles.dropDot} />
            <Text style={styles.locationText} numberOfLines={1}>{item.dropAddress}</Text>
          </View>
        </View>

        <View style={styles.fareSection}>
          <View>
            <Text style={styles.fareLabel}>Estimated Fare</Text>
            <Text style={styles.fareValue}>₹{item.estimatedFare}</Text>
          </View>
          {item.scheduledRidePremium > 0 && (
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumText}>+₹{item.scheduledRidePremium} premium</Text>
            </View>
          )}
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.rescheduleButton}
            onPress={() => {
              Alert.alert(
                'Reschedule',
                'Rescheduling feature will be available soon!',
                [{ text: 'OK' }]
              );
            }}
          >
            <Text style={styles.rescheduleButtonText}>Reschedule</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => handleCancelRide(item)}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Text style={styles.emptyIconText}>📅</Text>
      </View>
      <Text style={styles.emptyTitle}>No Scheduled Rides</Text>
      <Text style={styles.emptySubtitle}>
        Plan ahead and schedule your rides in advance for guaranteed pickup
      </Text>
      <TouchableOpacity
        style={styles.scheduleNowButton}
        onPress={() => navigation.navigate('HomeTab' as any, { screen: 'ScheduleRide', params: {} })}
      >
        <Text style={styles.scheduleNowButtonText}>Schedule a Ride</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading scheduled rides...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Scheduled Rides</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('HomeTab' as any, { screen: 'ScheduleRide', params: {} })}
        >
          <Text style={styles.addButtonText}>+ New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={rides}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderRideCard}
        contentContainerStyle={rides.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#2563eb']} />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  addButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
  },
  listContent: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
  },
  rideCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  rideCardUrgent: {
    borderWidth: 2,
    borderColor: '#f59e0b',
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  vehicleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  vehicleIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  vehicleType: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  timeBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  timeBadgeUrgent: {
    backgroundColor: '#fef3c7',
  },
  timeUntil: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563eb',
  },
  timeUntilUrgent: {
    color: '#d97706',
  },
  scheduleInfo: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  scheduleDate: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginRight: 8,
  },
  scheduleTime: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  locationSection: {
    marginBottom: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickupDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22c55e',
    marginRight: 12,
  },
  dropDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ef4444',
    marginRight: 12,
  },
  locationConnector: {
    width: 2,
    height: 16,
    backgroundColor: '#e5e7eb',
    marginLeft: 4,
    marginVertical: 4,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  fareSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    marginBottom: 16,
  },
  fareLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  fareValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#16a34a',
  },
  premiumBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  premiumText: {
    fontSize: 12,
    color: '#d97706',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  rescheduleButton: {
    flex: 1,
    backgroundColor: '#eff6ff',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  rescheduleButtonText: {
    color: '#2563eb',
    fontWeight: '600',
    fontSize: 14,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fef2f2',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#dc2626',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyIconText: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  scheduleNowButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  scheduleNowButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
