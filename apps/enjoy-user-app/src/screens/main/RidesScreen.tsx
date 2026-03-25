import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useRideStore, RideRecord } from '../../store/rideStore';

export default function RidesScreen() {
  const { rides } = useRideStore();
  const navigation = useNavigation();

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'COMPLETED': return styles.statusCompleted;
      case 'BOOKED': return styles.statusBooked;
      case 'IN_PROGRESS': return styles.statusInProgress;
      case 'CANCELLED': return styles.statusCancelled;
      case 'SCHEDULED': return styles.statusScheduled;
      default: return {};
    }
  };

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'MINI': return '🚗';
      case 'SEDAN': return '🚙';
      case 'SUV': return '🚐';
      case 'PREMIUM': return '✨';
      default: return '🚗';
    }
  };

  const formatDistance = (km: number) => {
    if (km >= 1000) return `${(km / 1000).toFixed(1)}K km`;
    return `${km} km`;
  };

  const renderRideItem = ({ item }: { item: RideRecord }) => (
    <TouchableOpacity
      style={styles.rideCard}
      activeOpacity={0.7}
      onPress={() => (navigation as any).navigate('HomeTab', { screen: 'RideDetails', params: { ride: item } })}
    >
      <View style={styles.rideHeader}>
        <View style={styles.rideHeaderLeft}>
          <Text style={styles.vehicleIcon}>{getVehicleIcon(item.vehicleType)}</Text>
          <View>
            <Text style={styles.vehicleType}>{item.vehicleType}</Text>
            <Text style={styles.rideDate}>
              {new Date(item.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>
        </View>
        <Text style={[styles.rideStatus, getStatusStyle(item.status)]}>
          {item.status}
        </Text>
      </View>

      <View style={styles.rideRoute}>
        <View style={styles.routePoint}>
          <View style={styles.pickupDot} />
          <Text style={styles.routeAddress} numberOfLines={1}>
            {item.pickupAddress}
          </Text>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.routePoint}>
          <View style={styles.dropDot} />
          <Text style={styles.routeAddress} numberOfLines={1}>
            {item.dropAddress}
          </Text>
        </View>
      </View>

      <View style={styles.rideFooter}>
        <View style={styles.fareSection}>
          <Text style={styles.rideFare}>₹{item.fare.toLocaleString('en-IN')}</Text>
          <Text style={styles.rideDistance}>{formatDistance(item.distance)}</Text>
        </View>
        <View style={styles.footerRight}>
          <Text style={styles.paymentBadge}>{item.paymentMethod}</Text>
          {item.isPool && <Text style={styles.poolBadge}>POOL</Text>}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={rides}
        renderItem={renderRideItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          rides.length > 0 ? (
            <Text style={styles.headerText}>{rides.length} ride{rides.length !== 1 ? 's' : ''}</Text>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🚗</Text>
            <Text style={styles.emptyText}>No rides yet</Text>
            <Text style={styles.emptySubtext}>
              Book your first ride and it will appear here
            </Text>
            <TouchableOpacity
              style={styles.bookFirstButton}
              onPress={() => (navigation as any).navigate('HomeTab', { screen: 'Home' })}
            >
              <Text style={styles.bookFirstText}>Book a Ride</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  headerText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
    fontWeight: '500',
  },
  rideCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  rideHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vehicleIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  vehicleType: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  rideDate: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  rideStatus: {
    fontSize: 11,
    fontWeight: '700',
    color: '#f59e0b',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  statusCompleted: {
    color: '#22c55e',
    backgroundColor: '#dcfce7',
  },
  statusBooked: {
    color: '#2563eb',
    backgroundColor: '#dbeafe',
  },
  statusInProgress: {
    color: '#f59e0b',
    backgroundColor: '#fef3c7',
  },
  statusCancelled: {
    color: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  statusScheduled: {
    color: '#8b5cf6',
    backgroundColor: '#ede9fe',
  },
  rideRoute: {
    marginBottom: 14,
  },
  routePoint: {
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
  routeAddress: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  routeLine: {
    width: 2,
    height: 20,
    backgroundColor: '#e5e7eb',
    marginLeft: 4,
    marginVertical: 4,
  },
  rideFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  fareSection: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  rideFare: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  rideDistance: {
    fontSize: 13,
    color: '#6b7280',
  },
  footerRight: {
    flexDirection: 'row',
    gap: 6,
  },
  paymentBadge: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    overflow: 'hidden',
  },
  poolBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563eb',
    backgroundColor: '#dbeafe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    overflow: 'hidden',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#374151',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 6,
    textAlign: 'center',
  },
  bookFirstButton: {
    marginTop: 20,
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  bookFirstText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
