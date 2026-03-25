import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/MainNavigator';
import type { RideRecord } from '../../store/rideStore';

type RideDetailsRouteProp = RouteProp<HomeStackParamList, 'RideDetails'>;
type RideDetailsNavigationProp = NativeStackNavigationProp<HomeStackParamList>;

const { width } = Dimensions.get('window');

const STATUS_CONFIG: Record<
  RideRecord['status'],
  { label: string; backgroundColor: string; color: string }
> = {
  BOOKED: { label: 'Booked', backgroundColor: '#dbeafe', color: '#2563eb' },
  IN_PROGRESS: { label: 'In Progress', backgroundColor: '#fef3c7', color: '#f59e0b' },
  COMPLETED: { label: 'Completed', backgroundColor: '#dcfce7', color: '#22c55e' },
  CANCELLED: { label: 'Cancelled', backgroundColor: '#fef2f2', color: '#ef4444' },
  SCHEDULED: { label: 'Scheduled', backgroundColor: '#ede9fe', color: '#8b5cf6' },
};

export default function RideDetailsScreen() {
  const route = useRoute<RideDetailsRouteProp>();
  const navigation = useNavigation<RideDetailsNavigationProp>();
  const { ride } = route.params;

  const statusConfig = STATUS_CONFIG[ride.status];

  const formattedDate = new Date(ride.createdAt).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const formatDistance = (km: number) => {
    if (km >= 1000) return `${(km / 1000).toFixed(1)}K km`;
    return `${km.toFixed(1)} km`;
  };

  const midLat = (ride.pickupLat + ride.dropLat) / 2;
  const midLng = (ride.pickupLng + ride.dropLng) / 2;
  const latDelta = Math.abs(ride.pickupLat - ride.dropLat) * 1.6 || 0.02;
  const lngDelta = Math.abs(ride.pickupLng - ride.dropLng) * 1.6 || 0.02;

  const handleBookAgain = () => {
    navigation.navigate('BookRide', {
      pickup: {
        lat: ride.pickupLat,
        lng: ride.pickupLng,
        address: ride.pickupAddress,
      },
      destination: {
        lat: ride.dropLat,
        lng: ride.dropLng,
        address: ride.dropAddress,
      },
    });
  };

  const renderDriverSection = () => {
    switch (ride.status) {
      case 'BOOKED':
        return (
          <View style={styles.driverCard}>
            <Text style={styles.sectionTitle}>Driver Details</Text>
            <View style={styles.driverPlaceholder}>
              <View style={styles.driverPlaceholderDot} />
              <Text style={styles.driverPlaceholderText}>
                Looking for driver...
              </Text>
            </View>
          </View>
        );

      case 'IN_PROGRESS':
      case 'COMPLETED':
        return (
          <View style={styles.driverCard}>
            <Text style={styles.sectionTitle}>Driver Details</Text>
            <View style={styles.driverInfo}>
              <View style={styles.driverAvatar}>
                <Text style={styles.driverInitial}>R</Text>
              </View>
              <View style={styles.driverDetails}>
                <Text style={styles.driverName}>Rajesh Kumar</Text>
                <Text style={styles.driverRating}>4.8 rating</Text>
              </View>
            </View>
            <View style={styles.driverMeta}>
              <View style={styles.driverMetaRow}>
                <Text style={styles.driverMetaLabel}>Phone</Text>
                <Text style={styles.driverMetaValue}>+91 98765 43210</Text>
              </View>
              <View style={styles.driverMetaRow}>
                <Text style={styles.driverMetaLabel}>Car</Text>
                <Text style={styles.driverMetaValue}>
                  White Maruti Suzuki Dzire
                </Text>
              </View>
              <View style={styles.driverMetaRow}>
                <Text style={styles.driverMetaLabel}>Plate</Text>
                <Text style={styles.driverMetaValue}>DL 01 AB 1234</Text>
              </View>
            </View>
          </View>
        );

      case 'CANCELLED':
        return (
          <View style={styles.driverCard}>
            <Text style={styles.sectionTitle}>Driver Details</Text>
            <View style={styles.driverPlaceholder}>
              <Text style={styles.driverCancelledText}>
                Ride was cancelled
              </Text>
            </View>
          </View>
        );

      case 'SCHEDULED':
        return (
          <View style={styles.driverCard}>
            <Text style={styles.sectionTitle}>Driver Details</Text>
            <View style={styles.driverPlaceholder}>
              <Text style={styles.driverScheduledText}>
                Driver will be assigned before pickup time
              </Text>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Banner */}
        <View
          style={[
            styles.statusBanner,
            { backgroundColor: statusConfig.backgroundColor },
          ]}
        >
          <Text style={[styles.statusBannerText, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </View>

        {/* Route Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Route</Text>
          <View style={styles.routeContainer}>
            <View style={styles.routeDots}>
              <View style={styles.pickupDot} />
              <View style={styles.routeLine} />
              <View style={styles.dropDot} />
            </View>
            <View style={styles.routeAddresses}>
              <Text style={styles.routeAddress} numberOfLines={2}>
                {ride.pickupAddress}
              </Text>
              <Text style={styles.routeAddress} numberOfLines={2}>
                {ride.dropAddress}
              </Text>
            </View>
          </View>
        </View>

        {/* Map */}
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              latitude: midLat,
              longitude: midLng,
              latitudeDelta: latDelta,
              longitudeDelta: lngDelta,
            }}
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            pitchEnabled={false}
          >
            <Marker
              coordinate={{
                latitude: ride.pickupLat,
                longitude: ride.pickupLng,
              }}
              title="Pickup"
            >
              <View style={styles.markerContainer}>
                <View style={[styles.markerDot, styles.markerPickup]} />
              </View>
            </Marker>
            <Marker
              coordinate={{
                latitude: ride.dropLat,
                longitude: ride.dropLng,
              }}
              title="Drop"
            >
              <View style={styles.markerContainer}>
                <View style={[styles.markerDot, styles.markerDrop]} />
              </View>
            </Marker>
          </MapView>
        </View>

        {/* Ride Info */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Ride Info</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Vehicle</Text>
              <Text style={styles.infoValue}>{ride.vehicleType}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Fare</Text>
              <Text style={styles.infoValueHighlight}>
                {'\u20B9'}{ride.fare.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Distance</Text>
              <Text style={styles.infoValue}>{formatDistance(ride.distance)}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Payment</Text>
              <Text style={styles.infoValue}>{ride.paymentMethod}</Text>
            </View>
          </View>
          <View style={styles.infoDateRow}>
            <Text style={styles.infoLabel}>Date & Time</Text>
            <Text style={styles.infoValue}>{formattedDate}</Text>
          </View>
          {(ride.isPool || ride.isBusinessRide) && (
            <View style={styles.badgesRow}>
              {ride.isPool && (
                <View style={styles.poolBadge}>
                  <Text style={styles.poolBadgeText}>POOL</Text>
                </View>
              )}
              {ride.isBusinessRide && (
                <View style={styles.businessBadge}>
                  <Text style={styles.businessBadgeText}>BUSINESS</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Driver / Car Details */}
        {renderDriverSection()}

        {/* Booked For Section */}
        {ride.riderName && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Booked For</Text>
            <View style={styles.bookedForRow}>
              <View style={styles.bookedForAvatar}>
                <Text style={styles.bookedForInitial}>
                  {ride.riderName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.bookedForDetails}>
                <Text style={styles.bookedForName}>{ride.riderName}</Text>
                {ride.riderPhone && (
                  <Text style={styles.bookedForPhone}>{ride.riderPhone}</Text>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Spacer for bottom button */}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Book Again Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.bookAgainButton}
          activeOpacity={0.8}
          onPress={handleBookAgain}
        >
          <Text style={styles.bookAgainText}>Book Again</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 0,
  },

  // Status Banner
  statusBanner: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 16,
  },
  statusBannerText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // Card
  card: {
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
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 14,
  },

  // Route
  routeContainer: {
    flexDirection: 'row',
  },
  routeDots: {
    width: 20,
    alignItems: 'center',
    paddingTop: 4,
  },
  pickupDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22c55e',
  },
  routeLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 4,
  },
  dropDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ef4444',
  },
  routeAddresses: {
    flex: 1,
    justifyContent: 'space-between',
    marginLeft: 8,
    minHeight: 60,
  },
  routeAddress: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },

  // Map
  mapContainer: {
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: '#fff',
  },
  markerPickup: {
    backgroundColor: '#22c55e',
  },
  markerDrop: {
    backgroundColor: '#ef4444',
  },

  // Info Grid
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  infoItem: {
    width: '50%',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  infoValueHighlight: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  infoDateRow: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },

  // Badges
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  poolBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  poolBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563eb',
  },
  businessBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  businessBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400e',
  },

  // Driver Card
  driverCard: {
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
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  driverInitial: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  driverDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  driverRating: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  driverMeta: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 12,
  },
  driverMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  driverMetaLabel: {
    fontSize: 13,
    color: '#6b7280',
  },
  driverMetaValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  driverPlaceholder: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  driverPlaceholderDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2563eb',
    marginRight: 10,
  },
  driverPlaceholderText: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
  },
  driverCancelledText: {
    fontSize: 14,
    color: '#ef4444',
  },
  driverScheduledText: {
    fontSize: 14,
    color: '#8b5cf6',
  },

  // Booked For
  bookedForRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookedForAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bookedForInitial: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  bookedForDetails: {
    flex: 1,
  },
  bookedForName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  bookedForPhone: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },

  // Bottom Bar
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  bookAgainButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  bookAgainText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
