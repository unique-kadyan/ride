import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/MainNavigator';
import { api } from '../../../shared/services/apiClient';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'PoolRide'>;
type PoolRideRouteProp = RouteProp<HomeStackParamList, 'PoolRide'>;

interface PoolPassenger {
  id: number;
  maskedName: string;
  userRating: number | null;
  pickupAddress: string;
  dropAddress: string;
  pickupOrder: number;
  dropOrder: number;
  status: string;
  estimatedPickupTime: string | null;
  estimatedDropTime: string | null;
}

interface PoolRideData {
  id: number;
  status: string;
  driverId: number | null;
  maxPassengers: number;
  currentPassengers: number;
  estimatedDuration: number | null;
  passengers: PoolPassenger[];
  currentUserRideId: number | null;
  currentUserFare: number | null;
  currentUserSavings: number | null;
  currentUserDiscountPercentage: number | null;
  currentUserPickupOrder: number | null;
  currentUserDropOrder: number | null;
  isCurrentUserPoolCreator: boolean | null;
  estimatedBonusPoints: number | null;
}

const statusColors: Record<string, { bg: string; text: string }> = {
  WAITING: { bg: '#fef3c7', text: '#92400e' },
  PICKUP_NEXT: { bg: '#dbeafe', text: '#1e40af' },
  PICKED_UP: { bg: '#dcfce7', text: '#166534' },
  DROP_NEXT: { bg: '#ede9fe', text: '#5b21b6' },
  DROPPED: { bg: '#f3f4f6', text: '#6b7280' },
};

const rideStatusInfo: Record<string, { label: string; color: string }> = {
  REQUESTED: { label: 'Finding co-passengers...', color: '#f59e0b' },
  SEARCHING_DRIVER: { label: 'Looking for driver...', color: '#3b82f6' },
  DRIVER_ASSIGNED: { label: 'Driver on the way', color: '#8b5cf6' },
  DRIVER_ARRIVED: { label: 'Driver arrived', color: '#22c55e' },
  ON_TRIP: { label: 'Ride in progress', color: '#16a34a' },
  COMPLETED: { label: 'Ride completed', color: '#6b7280' },
};

export default function PoolRideScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<PoolRideRouteProp>();
  const { poolId, rideId } = route.params;

  const [poolData, setPoolData] = useState<PoolRideData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPoolData = useCallback(async () => {
    try {
      const response = await api.getPoolRide(poolId, 1); // userId would come from auth
      setPoolData(response.data);
    } catch (error) {
      console.log('Failed to fetch pool data:', error);
      Alert.alert('Error', 'Failed to load pool ride details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [poolId]);

  useEffect(() => {
    fetchPoolData();

    // Poll for updates every 10 seconds
    const interval = setInterval(fetchPoolData, 10000);
    return () => clearInterval(interval);
  }, [fetchPoolData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPoolData();
  };

  const handleCancelRide = () => {
    Alert.alert(
      'Cancel Pool Ride',
      'Are you sure you want to cancel? You may be charged a cancellation fee.',
      [
        { text: 'Keep Ride', style: 'cancel' },
        {
          text: 'Cancel Ride',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.cancelRide(rideId, 'User cancelled pool ride');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel ride');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#16a34a" />
        <Text style={styles.loadingText}>Loading pool ride...</Text>
      </View>
    );
  }

  if (!poolData) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load pool ride</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchPoolData}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const statusInfo = rideStatusInfo[poolData.status] || rideStatusInfo.REQUESTED;
  const currentUserPassenger = poolData.passengers.find(
    (p) => p.pickupOrder === poolData.currentUserPickupOrder
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#16a34a']} />
      }
    >
      {/* Status Header */}
      <View style={[styles.statusHeader, { backgroundColor: statusInfo.color }]}>
        <Text style={styles.statusHeaderText}>{statusInfo.label}</Text>
        <View style={styles.passengerCountBadge}>
          <Text style={styles.passengerCountText}>
            {poolData.currentPassengers}/{poolData.maxPassengers} riders
          </Text>
        </View>
      </View>

      {/* Savings Card */}
      <View style={styles.savingsCard}>
        <View style={styles.savingsRow}>
          <View>
            <Text style={styles.savingsLabel}>Your Fare</Text>
            <Text style={styles.savingsFare}>
              {'\u20B9'}{Math.round(poolData.currentUserFare || 0)}
            </Text>
          </View>
          <View style={styles.savingsBadge}>
            <Text style={styles.savingsBadgeText}>
              Saving {Math.round(poolData.currentUserDiscountPercentage || 0)}%
            </Text>
          </View>
        </View>
        <View style={styles.savingsDetail}>
          <Text style={styles.savingsDetailText}>
            You&apos;re saving {'\u20B9'}{Math.round(poolData.currentUserSavings || 0)} by sharing this ride
          </Text>
        </View>
      </View>

      {/* Pool Creator Badge */}
      {poolData.isCurrentUserPoolCreator && (
        <View style={styles.creatorBadgeCard}>
          <Text style={styles.creatorBadgeIcon}>*</Text>
          <View style={styles.creatorBadgeContent}>
            <Text style={styles.creatorBadgeTitle}>You shared this cab!</Text>
            <Text style={styles.creatorBadgeText}>
              You&apos;ll earn 50 bonus points for each co-passenger who completes the ride
            </Text>
          </View>
        </View>
      )}

      {/* Bonus Points Card */}
      {poolData.estimatedBonusPoints != null && poolData.estimatedBonusPoints > 0 && (
        <View style={styles.bonusPointsCard}>
          <View style={styles.bonusPointsRow}>
            <View>
              <Text style={styles.bonusPointsLabel}>Estimated Loyalty Points</Text>
              <Text style={styles.bonusPointsValue}>+{poolData.estimatedBonusPoints} pts</Text>
            </View>
            <View style={styles.bonusMultiplierBadge}>
              <Text style={styles.bonusMultiplierText}>2x POOL BONUS</Text>
            </View>
          </View>
          <Text style={styles.bonusPointsHint}>
            Pool rides earn double loyalty points compared to regular rides
          </Text>
        </View>
      )}

      {/* Route Timeline */}
      <View style={styles.routeCard}>
        <Text style={styles.sectionTitle}>Route Timeline</Text>
        <View style={styles.timeline}>
          {/* Generate timeline from passengers */}
          {generateTimeline(poolData.passengers, poolData.currentUserPickupOrder).map((item, index) => (
            <View key={index} style={styles.timelineItem}>
              <View style={styles.timelineLeft}>
                <View
                  style={[
                    styles.timelineDot,
                    item.isPickup ? styles.pickupDot : styles.dropDot,
                    item.isCurrentUser && styles.currentUserDot,
                  ]}
                />
                {index < generateTimeline(poolData.passengers, poolData.currentUserPickupOrder).length - 1 && (
                  <View style={styles.timelineLine} />
                )}
              </View>
              <View style={styles.timelineContent}>
                <View style={styles.timelineHeader}>
                  <Text style={styles.timelineType}>
                    {item.isPickup ? 'Pickup' : 'Drop'}
                  </Text>
                  {item.isCurrentUser && (
                    <View style={styles.youBadge}>
                      <Text style={styles.youBadgeText}>You</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.timelineAddress} numberOfLines={1}>
                  {item.address}
                </Text>
                <Text style={styles.timelineName}>{item.name}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Co-Passengers Card */}
      <View style={styles.passengersCard}>
        <Text style={styles.sectionTitle}>Co-Passengers</Text>
        {poolData.passengers.map((passenger, index) => (
          <View key={passenger.id || index} style={styles.passengerItem}>
            <View style={styles.passengerAvatar}>
              <Text style={styles.passengerAvatarText}>
                {passenger.maskedName?.charAt(0) || '?'}
              </Text>
            </View>
            <View style={styles.passengerInfo}>
              <Text style={styles.passengerName}>{passenger.maskedName}</Text>
              {passenger.userRating && (
                <View style={styles.ratingRow}>
                  <Text style={styles.ratingStar}>*</Text>
                  <Text style={styles.ratingText}>{passenger.userRating.toFixed(1)}</Text>
                </View>
              )}
            </View>
            <View
              style={[
                styles.passengerStatus,
                { backgroundColor: statusColors[passenger.status]?.bg || '#f3f4f6' },
              ]}
            >
              <Text
                style={[
                  styles.passengerStatusText,
                  { color: statusColors[passenger.status]?.text || '#6b7280' },
                ]}
              >
                {formatPassengerStatus(passenger.status)}
              </Text>
            </View>
          </View>
        ))}

        {poolData.currentPassengers < poolData.maxPassengers && (
          <View style={styles.waitingForMore}>
            <Text style={styles.waitingIcon}>+</Text>
            <Text style={styles.waitingText}>
              Waiting for {poolData.maxPassengers - poolData.currentPassengers} more rider(s)
            </Text>
          </View>
        )}
      </View>

      {/* Your Fare Breakdown */}
      <View style={styles.fareCard}>
        <Text style={styles.sectionTitle}>Fare Breakdown</Text>
        <View style={styles.fareRow}>
          <Text style={styles.fareLabel}>Base Fare</Text>
          <Text style={styles.fareValue}>
            {'\u20B9'}{Math.round((poolData.currentUserFare || 0) / (1 - (poolData.currentUserDiscountPercentage || 0) / 100))}
          </Text>
        </View>
        <View style={styles.fareRow}>
          <Text style={styles.fareLabel}>Pool Discount ({Math.round(poolData.currentUserDiscountPercentage || 0)}%)</Text>
          <Text style={styles.fareDiscount}>
            -{'\u20B9'}{Math.round(poolData.currentUserSavings || 0)}
          </Text>
        </View>
        <View style={[styles.fareRow, styles.fareTotalRow]}>
          <Text style={styles.fareTotalLabel}>Total</Text>
          <Text style={styles.fareTotalValue}>
            {'\u20B9'}{Math.round(poolData.currentUserFare || 0)}
          </Text>
        </View>
        {poolData.estimatedBonusPoints != null && poolData.estimatedBonusPoints > 0 && (
          <View style={styles.farePointsRow}>
            <Text style={styles.farePointsLabel}>Loyalty Points (2x bonus)</Text>
            <Text style={styles.farePointsValue}>+{poolData.estimatedBonusPoints} pts</Text>
          </View>
        )}
      </View>

      {/* Ride Completed - Points Earned Banner */}
      {poolData.status === 'COMPLETED' && (
        <View style={styles.completedBanner}>
          <Text style={styles.completedBannerTitle}>Ride Completed!</Text>
          {poolData.estimatedBonusPoints != null && (
            <Text style={styles.completedBannerText}>
              +{poolData.estimatedBonusPoints} loyalty points earned (2x pool bonus)
            </Text>
          )}
          {poolData.isCurrentUserPoolCreator && poolData.currentPassengers > 1 && (
            <Text style={styles.completedBannerText}>
              +{(poolData.currentPassengers - 1) * 50} bonus points for sharing your cab!
            </Text>
          )}
        </View>
      )}

      {/* Pool Info */}
      <View style={styles.infoCard}>
        <View style={styles.infoItem}>
          <Text style={styles.infoIcon}>*</Text>
          <Text style={styles.infoText}>
            Route is optimized for all passengers. There may be slight detours.
          </Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoIcon}>*</Text>
          <Text style={styles.infoText}>
            Co-passenger names are masked for privacy and safety.
          </Text>
        </View>
      </View>

      {/* Cancel Button */}
      {['REQUESTED', 'SEARCHING_DRIVER', 'DRIVER_ASSIGNED'].includes(poolData.status) && (
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancelRide}>
          <Text style={styles.cancelButtonText}>Cancel Ride</Text>
        </TouchableOpacity>
      )}

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

// Helper function to generate timeline
function generateTimeline(
  passengers: PoolPassenger[],
  currentUserPickupOrder: number | null | undefined
): Array<{ isPickup: boolean; address: string; name: string; isCurrentUser: boolean; order: number }> {
  const timeline: Array<{ isPickup: boolean; address: string; name: string; isCurrentUser: boolean; order: number }> = [];

  // Add pickups
  passengers.forEach((p) => {
    timeline.push({
      isPickup: true,
      address: p.pickupAddress,
      name: p.maskedName,
      isCurrentUser: p.pickupOrder === currentUserPickupOrder,
      order: p.pickupOrder,
    });
  });

  // Add drops
  passengers.forEach((p) => {
    timeline.push({
      isPickup: false,
      address: p.dropAddress,
      name: p.maskedName,
      isCurrentUser: p.pickupOrder === currentUserPickupOrder,
      order: p.dropOrder + 100, // Offset to sort after pickups
    });
  });

  // Sort by order
  return timeline.sort((a, b) => a.order - b.order);
}

function formatPassengerStatus(status: string): string {
  const statusMap: Record<string, string> = {
    WAITING: 'Waiting',
    PICKUP_NEXT: 'Next pickup',
    PICKED_UP: 'In car',
    DROP_NEXT: 'Next drop',
    DROPPED: 'Dropped off',
  };
  return statusMap[status] || status;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#16a34a',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 20,
    paddingBottom: 20,
  },
  statusHeaderText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  passengerCountBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  passengerCountText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  savingsCard: {
    backgroundColor: '#dcfce7',
    margin: 16,
    marginTop: -8,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  savingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  savingsLabel: {
    fontSize: 13,
    color: '#166534',
  },
  savingsFare: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#166534',
    marginTop: 2,
  },
  savingsBadge: {
    backgroundColor: '#16a34a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  savingsBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  savingsDetail: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#bbf7d0',
  },
  savingsDetailText: {
    fontSize: 13,
    color: '#166534',
  },
  routeCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  timeline: {
    paddingLeft: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  timelineLeft: {
    width: 24,
    alignItems: 'center',
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    zIndex: 1,
  },
  pickupDot: {
    backgroundColor: '#22c55e',
  },
  dropDot: {
    backgroundColor: '#ef4444',
  },
  currentUserDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: '#2563eb',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#e5e7eb',
    marginTop: -4,
    marginBottom: -8,
  },
  timelineContent: {
    flex: 1,
    paddingLeft: 12,
    paddingBottom: 16,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  timelineType: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  youBadge: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  youBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  timelineAddress: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  timelineName: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  passengersCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  passengerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  passengerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  passengerAvatarText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
  },
  passengerInfo: {
    flex: 1,
  },
  passengerName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111827',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  ratingStar: {
    fontSize: 12,
    color: '#f59e0b',
    marginRight: 4,
  },
  ratingText: {
    fontSize: 12,
    color: '#6b7280',
  },
  passengerStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  passengerStatusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  waitingForMore: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginTop: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  waitingIcon: {
    fontSize: 18,
    fontWeight: '600',
    color: '#9ca3af',
    marginRight: 8,
  },
  waitingText: {
    fontSize: 14,
    color: '#6b7280',
  },
  fareCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  fareLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  fareValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  fareDiscount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#16a34a',
  },
  fareTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    marginTop: 8,
    paddingTop: 12,
  },
  fareTotalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  fareTotalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#16a34a',
  },
  infoCard: {
    backgroundColor: '#fffbeb',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
  },
  infoItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoIcon: {
    fontSize: 14,
    color: '#f59e0b',
    marginRight: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#92400e',
    lineHeight: 18,
  },
  cancelButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ef4444',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
  },
  creatorBadgeCard: {
    flexDirection: 'row',
    backgroundColor: '#fef3c7',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  creatorBadgeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  creatorBadgeContent: {
    flex: 1,
  },
  creatorBadgeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400e',
    marginBottom: 2,
  },
  creatorBadgeText: {
    fontSize: 12,
    color: '#a16207',
    lineHeight: 16,
  },
  bonusPointsCard: {
    backgroundColor: '#ede9fe',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 14,
  },
  bonusPointsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bonusPointsLabel: {
    fontSize: 12,
    color: '#5b21b6',
  },
  bonusPointsValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#5b21b6',
    marginTop: 2,
  },
  bonusMultiplierBadge: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  bonusMultiplierText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  bonusPointsHint: {
    fontSize: 11,
    color: '#6d28d9',
    marginTop: 8,
  },
  farePointsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    marginTop: 4,
  },
  farePointsLabel: {
    fontSize: 13,
    color: '#7c3aed',
    fontWeight: '500',
  },
  farePointsValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#7c3aed',
  },
  completedBanner: {
    backgroundColor: '#16a34a',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  completedBannerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  completedBannerText: {
    fontSize: 14,
    color: '#dcfce7',
    marginTop: 2,
  },
  bottomPadding: {
    height: 32,
  },
});
