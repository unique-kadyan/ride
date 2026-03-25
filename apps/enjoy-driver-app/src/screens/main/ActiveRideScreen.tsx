import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import * as Location from 'expo-location';
import { useLocationTracking } from '../../services/LocationTrackingService';
import { useAuthStore } from '../../store/authStore';

const { width, height } = Dimensions.get('window');

type RideState = 'GOING_TO_PICKUP' | 'ARRIVED' | 'ON_TRIP' | 'AT_STOP' | 'COMPLETED';

interface RideStop {
  id: number;
  stopOrder: number;
  latitude: number;
  longitude: number;
  address: string;
  status: 'PENDING' | 'EN_ROUTE' | 'ARRIVED' | 'WAITING' | 'COMPLETED' | 'SKIPPED';
  estimatedWaitMinutes: number;
  waitTimeMinutes?: number;
  arrivedAt?: Date;
}

interface RideParams {
  rideId: string;
  pickup: { latitude: number; longitude: number; address: string };
  drop: { latitude: number; longitude: number; address: string };
  fare: number;
  riderName: string;
  riderPhone: string;
  isMultiStop?: boolean;
  stops?: RideStop[];
}

export default function ActiveRideScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<{ params: RideParams }, 'params'>>();

  const mapRef = useRef<MapView>(null);
  const { driver } = useAuthStore();

  const [rideState, setRideState] = useState<RideState>('GOING_TO_PICKUP');
  const [currentLocation, setCurrentLocation] = useState<Location.LocationObject | null>(null);
  const [isTrackingActive, setIsTrackingActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(true);

  // Multi-stop state
  const [stops, setStops] = useState<RideStop[]>([]);
  const [currentStopIndex, setCurrentStopIndex] = useState(-1);
  const [isMultiStop, setIsMultiStop] = useState(false);
  const [stopWaitTimer, setStopWaitTimer] = useState(0);
  const waitTimerRef = useRef<NodeJS.Timeout | null>(null);

  const {
    initialize,
    startTracking,
    stopTracking,
    setActiveRide,
    isConnected,
  } = useLocationTracking();

  // Get ride data from route params or use mock data
  const ride = route.params || {
    rideId: 'mock-ride-123',
    pickup: { latitude: 28.6139, longitude: 77.209, address: 'Connaught Place, Delhi' },
    drop: { latitude: 28.6304, longitude: 77.2177, address: 'India Gate, Delhi' },
    fare: 150,
    riderName: 'Priya S.',
    riderPhone: '9876543210',
    isMultiStop: false,
    stops: [],
  };

  // Initialize multi-stop data
  useEffect(() => {
    if (ride.isMultiStop && ride.stops && ride.stops.length > 0) {
      setIsMultiStop(true);
      setStops(ride.stops);
    }
  }, [ride.isMultiStop, ride.stops]);

  // Wait timer for stops
  useEffect(() => {
    if (rideState === 'AT_STOP' && currentStopIndex >= 0) {
      waitTimerRef.current = setInterval(() => {
        setStopWaitTimer(prev => prev + 1);
      }, 1000);
    } else {
      if (waitTimerRef.current) {
        clearInterval(waitTimerRef.current);
        waitTimerRef.current = null;
      }
      setStopWaitTimer(0);
    }

    return () => {
      if (waitTimerRef.current) {
        clearInterval(waitTimerRef.current);
      }
    };
  }, [rideState, currentStopIndex]);

  // Initialize location tracking on mount
  useEffect(() => {
    const initTracking = async () => {
      try {
        if (driver?.id) {
          await initialize(String(driver.id));
          await startTracking(String(ride.rideId));
          setIsTrackingActive(true);
        }
      } catch (error) {
        console.error('Failed to initialize tracking:', error);
        Alert.alert('Warning', 'Location tracking could not be started. Rider may not see your location.');
      } finally {
        setIsConnecting(false);
      }
    };

    initTracking();

    // Get current location
    (async () => {
      const location = await Location.getCurrentPositionAsync({});
      setCurrentLocation(location);
    })();

    return () => {
      // Cleanup tracking when leaving screen
      stopTracking();
    };
  }, []);

  // Update active ride when state changes
  useEffect(() => {
    if (rideState === 'ON_TRIP') {
      setActiveRide(ride.rideId);
    }
  }, [rideState]);

  // Fit map to show driver and destination
  useEffect(() => {
    if (mapRef.current && currentLocation) {
      const destination = rideState === 'ON_TRIP'
        ? ride.drop
        : ride.pickup;

      mapRef.current.fitToCoordinates([
        { latitude: currentLocation.coords.latitude, longitude: currentLocation.coords.longitude },
        destination,
      ], {
        edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
        animated: true,
      });
    }
  }, [currentLocation, rideState]);

  const handleArrived = async () => {
    setRideState('ARRIVED');
    // TODO: Call API to update ride status
    try {
      // await api.updateRideStatus(ride.rideId, 'DRIVER_ARRIVED');
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleStartRide = async () => {
    setRideState('ON_TRIP');
    setActiveRide(ride.rideId);
    // TODO: Call API to start ride
    try {
      // await api.updateRideStatus(ride.rideId, 'IN_PROGRESS');
    } catch (error) {
      console.error('Failed to start ride:', error);
    }
  };

  const handleCompleteRide = async () => {
    setRideState('COMPLETED');

    // Stop tracking
    await stopTracking();
    setActiveRide(null);

    // TODO: Call API to complete ride
    try {
      // await api.updateRideStatus(ride.rideId, 'COMPLETED');
    } catch (error) {
      console.error('Failed to complete ride:', error);
    }

    Alert.alert(
      'Ride Completed!',
      `You earned Rs.${ride.fare} for this trip`,
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  // Multi-stop handlers
  const handleArrivedAtStop = async (stopIndex: number) => {
    const updatedStops = [...stops];
    updatedStops[stopIndex] = {
      ...updatedStops[stopIndex],
      status: 'ARRIVED',
      arrivedAt: new Date(),
    };
    setStops(updatedStops);
    setRideState('AT_STOP');
    setCurrentStopIndex(stopIndex);

    // TODO: Call API to mark stop arrived
    try {
      // await api.markStopArrived(ride.rideId, stops[stopIndex].id);
    } catch (error) {
      console.error('Failed to update stop status:', error);
    }
  };

  const handleCompleteStop = async () => {
    if (currentStopIndex < 0) return;

    const updatedStops = [...stops];
    updatedStops[currentStopIndex] = {
      ...updatedStops[currentStopIndex],
      status: 'COMPLETED',
      waitTimeMinutes: Math.floor(stopWaitTimer / 60),
    };
    setStops(updatedStops);

    // TODO: Call API to mark stop completed
    try {
      // await api.markStopCompleted(ride.rideId, stops[currentStopIndex].id);
    } catch (error) {
      console.error('Failed to complete stop:', error);
    }

    // Check if there are more stops
    const nextStopIndex = currentStopIndex + 1;
    if (nextStopIndex < stops.length) {
      setCurrentStopIndex(nextStopIndex);
      setRideState('ON_TRIP');
    } else {
      // All stops completed, continue to final destination
      setCurrentStopIndex(-1);
      setRideState('ON_TRIP');
    }
  };

  const getNextDestination = () => {
    if (rideState === 'GOING_TO_PICKUP' || rideState === 'ARRIVED') {
      return ride.pickup;
    }

    if (isMultiStop && rideState === 'ON_TRIP') {
      // Find next pending stop
      const nextStop = stops.find(s => s.status === 'PENDING' || s.status === 'EN_ROUTE');
      if (nextStop) {
        return {
          latitude: nextStop.latitude,
          longitude: nextStop.longitude,
          address: nextStop.address,
        };
      }
    }

    return ride.drop;
  };

  const formatWaitTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCallRider = () => {
    Linking.openURL(`tel:${ride.riderPhone}`);
  };

  const handleMessageRider = () => {
    Linking.openURL(`sms:${ride.riderPhone}`);
  };

  const handleCancelRide = () => {
    Alert.alert(
      'Cancel Ride',
      'Are you sure you want to cancel this ride? This may affect your acceptance rate.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            await stopTracking();
            setActiveRide(null);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const getActionButton = () => {
    switch (rideState) {
      case 'GOING_TO_PICKUP':
        return (
          <TouchableOpacity style={styles.actionButton} onPress={handleArrived}>
            <Text style={styles.actionButtonText}>I&apos;ve Arrived</Text>
          </TouchableOpacity>
        );
      case 'ARRIVED':
        return (
          <TouchableOpacity style={styles.actionButton} onPress={handleStartRide}>
            <Text style={styles.actionButtonText}>Start Ride</Text>
          </TouchableOpacity>
        );
      case 'ON_TRIP': {
        // Check if we're heading to a stop
        const nextPendingStop = stops.findIndex(s => s.status === 'PENDING' || s.status === 'EN_ROUTE');
        if (isMultiStop && nextPendingStop >= 0) {
          return (
            <TouchableOpacity
              style={[styles.actionButton, styles.stopButton]}
              onPress={() => handleArrivedAtStop(nextPendingStop)}
            >
              <Text style={styles.actionButtonText}>
                Arrived at Stop {nextPendingStop + 1}
              </Text>
            </TouchableOpacity>
          );
        }
        return (
          <TouchableOpacity
            style={[styles.actionButton, styles.completeButton]}
            onPress={handleCompleteRide}
          >
            <Text style={styles.actionButtonText}>Complete Ride</Text>
          </TouchableOpacity>
        );
      }
      case 'AT_STOP':
        return (
          <View style={styles.atStopActions}>
            <View style={styles.waitTimerContainer}>
              <Text style={styles.waitTimerLabel}>Wait Time</Text>
              <Text style={styles.waitTimerValue}>{formatWaitTime(stopWaitTimer)}</Text>
              {stopWaitTimer > 180 && (
                <Text style={styles.waitChargeNote}>
                  Wait charges apply (Rs.2/min after 3 mins)
                </Text>
              )}
            </View>
            <TouchableOpacity
              style={[styles.actionButton, styles.stopButton]}
              onPress={handleCompleteStop}
            >
              <Text style={styles.actionButtonText}>Done at Stop</Text>
            </TouchableOpacity>
          </View>
        );
      default:
        return null;
    }
  };

  const getStatusText = () => {
    switch (rideState) {
      case 'GOING_TO_PICKUP':
        return 'Navigate to pickup location';
      case 'ARRIVED':
        return 'Waiting for rider';
      case 'ON_TRIP':
        if (isMultiStop) {
          const nextStop = stops.find(s => s.status === 'PENDING' || s.status === 'EN_ROUTE');
          if (nextStop) {
            return `Navigate to Stop ${nextStop.stopOrder}`;
          }
        }
        return 'Navigate to drop location';
      case 'AT_STOP':
        return `Waiting at Stop ${currentStopIndex + 1}`;
      default:
        return '';
    }
  };

  const destination = getNextDestination();

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: ride.pickup.latitude,
          longitude: ride.pickup.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        showsUserLocation
        showsMyLocationButton
        followsUserLocation={rideState === 'ON_TRIP'}
      >
        {/* Pickup Marker */}
        <Marker
          coordinate={ride.pickup}
          title="Pickup"
        >
          <View style={styles.markerContainer}>
            <View style={[styles.markerDot, styles.pickupMarker]} />
          </View>
        </Marker>

        {/* Drop Marker */}
        <Marker
          coordinate={ride.drop}
          title="Drop"
        >
          <View style={styles.markerContainer}>
            <View style={[styles.markerDot, styles.dropMarker]} />
          </View>
        </Marker>

        {/* Stop Markers */}
        {isMultiStop && stops.map((stop, index) => (
          <Marker
            key={stop.id}
            coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
            title={`Stop ${stop.stopOrder}`}
          >
            <View style={styles.markerContainer}>
              <View style={[
                styles.stopMarker,
                stop.status === 'COMPLETED' && styles.stopMarkerCompleted,
                index === currentStopIndex && styles.stopMarkerCurrent,
              ]}>
                <Text style={styles.stopMarkerText}>{stop.stopOrder}</Text>
              </View>
            </View>
          </Marker>
        ))}

        {/* Route line to destination */}
        {currentLocation && (
          <Polyline
            coordinates={[
              {
                latitude: currentLocation.coords.latitude,
                longitude: currentLocation.coords.longitude,
              },
              destination,
            ]}
            strokeWidth={4}
            strokeColor="#2563eb"
            lineDashPattern={[1]}
          />
        )}
      </MapView>

      {/* Tracking Status Indicator */}
      <View style={styles.trackingIndicator}>
        {isConnecting ? (
          <>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.trackingText}>Connecting...</Text>
          </>
        ) : isTrackingActive && isConnected() ? (
          <>
            <View style={styles.trackingDot} />
            <Text style={styles.trackingText}>Live Tracking</Text>
          </>
        ) : (
          <>
            <View style={[styles.trackingDot, styles.trackingDotOffline]} />
            <Text style={styles.trackingText}>Offline</Text>
          </>
        )}
      </View>

      <View style={styles.bottomSheet}>
        <View style={styles.statusBar}>
          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>

        <View style={styles.rideInfo}>
          <View style={styles.locationRow}>
            <View style={rideState === 'ON_TRIP' ? styles.dropDot : styles.pickupDot} />
            <Text style={styles.locationText} numberOfLines={1}>
              {rideState === 'ON_TRIP' ? ride.drop.address : ride.pickup.address}
            </Text>
          </View>

          <View style={styles.riderInfo}>
            <View style={styles.riderAvatar}>
              <Text style={styles.riderInitial}>{ride.riderName[0]}</Text>
            </View>
            <View style={styles.riderDetails}>
              <Text style={styles.riderName}>{ride.riderName}</Text>
              <Text style={styles.riderLabel}>Rider</Text>
            </View>
            <TouchableOpacity style={styles.actionIconButton} onPress={handleCallRider}>
              <Text style={styles.actionIconText}>C</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionIconButton} onPress={handleMessageRider}>
              <Text style={styles.actionIconText}>M</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Multi-stop List */}
        {isMultiStop && stops.length > 0 && (
          <View style={styles.stopsListContainer}>
            <Text style={styles.stopsListTitle}>Trip Stops ({stops.length})</Text>
            {stops.map((stop, index) => (
              <View key={stop.id} style={styles.stopListItem}>
                <View style={[
                  styles.stopListDot,
                  stop.status === 'COMPLETED' && styles.stopListDotCompleted,
                  index === currentStopIndex && styles.stopListDotCurrent,
                ]}>
                  {stop.status === 'COMPLETED' ? (
                    <Text style={styles.stopListCheck}>Y</Text>
                  ) : (
                    <Text style={styles.stopListNumber}>{stop.stopOrder}</Text>
                  )}
                </View>
                <View style={styles.stopListContent}>
                  <Text style={[
                    styles.stopListAddress,
                    stop.status === 'COMPLETED' && styles.stopListAddressCompleted,
                  ]} numberOfLines={1}>
                    {stop.address}
                  </Text>
                  <Text style={styles.stopListMeta}>
                    Wait: {stop.estimatedWaitMinutes} min
                    {stop.status === 'COMPLETED' && stop.waitTimeMinutes !== undefined && (
                      <Text> (Actual: {stop.waitTimeMinutes} min)</Text>
                    )}
                  </Text>
                </View>
                {stop.status === 'COMPLETED' && (
                  <View style={styles.stopCompletedBadge}>
                    <Text style={styles.stopCompletedText}>Done</Text>
                  </View>
                )}
                {index === currentStopIndex && rideState === 'AT_STOP' && (
                  <View style={styles.stopWaitingBadge}>
                    <Text style={styles.stopWaitingText}>Waiting</Text>
                  </View>
                )}
              </View>
            ))}
            {/* Final destination indicator */}
            <View style={styles.stopListItem}>
              <View style={[styles.stopListDot, styles.stopListDotDrop]}>
                <Text style={styles.stopListDropIcon}>F</Text>
              </View>
              <View style={styles.stopListContent}>
                <Text style={styles.stopListAddress} numberOfLines={1}>
                  {ride.drop.address}
                </Text>
                <Text style={styles.stopListMeta}>Final Drop-off</Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.fareCard}>
          <Text style={styles.fareLabel}>Trip Fare</Text>
          <Text style={styles.fareAmount}>Rs.{ride.fare}</Text>
        </View>

        {getActionButton()}

        {rideState !== 'ON_TRIP' && rideState !== 'COMPLETED' && (
          <TouchableOpacity style={styles.cancelLink} onPress={handleCancelRide}>
            <Text style={styles.cancelText}>Cancel Ride</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width,
    height: height * 0.45,
  },
  trackingIndicator: {
    position: 'absolute',
    top: 50,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  trackingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22c55e',
    marginRight: 6,
  },
  trackingDotOffline: {
    backgroundColor: '#ef4444',
  },
  trackingText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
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
  pickupMarker: {
    backgroundColor: '#22c55e',
  },
  dropMarker: {
    backgroundColor: '#ef4444',
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  statusBar: {
    backgroundColor: '#f0fdf4',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 14,
    color: '#10b981',
    textAlign: 'center',
    fontWeight: '500',
  },
  rideInfo: {
    marginBottom: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  pickupDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#22c55e',
    marginRight: 12,
  },
  dropDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ef4444',
    marginRight: 12,
  },
  locationText: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  riderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 12,
  },
  riderAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  riderInitial: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  riderDetails: {
    flex: 1,
    marginLeft: 12,
  },
  riderName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  riderLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  actionIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  actionIconText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  fareCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  fareLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  fareAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  actionButton: {
    backgroundColor: '#10b981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  completeButton: {
    backgroundColor: '#2563eb',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  cancelLink: {
    alignItems: 'center',
    marginTop: 16,
  },
  cancelText: {
    color: '#ef4444',
    fontSize: 14,
  },
  // Multi-stop styles
  stopMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f59e0b',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  stopMarkerCompleted: {
    backgroundColor: '#22c55e',
  },
  stopMarkerCurrent: {
    backgroundColor: '#2563eb',
    borderColor: '#bfdbfe',
    borderWidth: 3,
  },
  stopMarkerText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stopButton: {
    backgroundColor: '#f59e0b',
  },
  atStopActions: {
    gap: 12,
  },
  waitTimerContainer: {
    backgroundColor: '#fef3c7',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  waitTimerLabel: {
    fontSize: 12,
    color: '#92400e',
    marginBottom: 4,
  },
  waitTimerValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#92400e',
  },
  waitChargeNote: {
    fontSize: 11,
    color: '#b45309',
    marginTop: 4,
  },
  stopsListContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  stopsListTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  stopListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  stopListDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stopListDotCompleted: {
    backgroundColor: '#22c55e',
  },
  stopListDotCurrent: {
    backgroundColor: '#2563eb',
  },
  stopListDotDrop: {
    backgroundColor: '#ef4444',
  },
  stopListCheck: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  stopListNumber: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stopListDropIcon: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  stopListContent: {
    flex: 1,
  },
  stopListAddress: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  stopListAddressCompleted: {
    color: '#6b7280',
  },
  stopListMeta: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  stopCompletedBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  stopCompletedText: {
    fontSize: 10,
    color: '#166534',
    fontWeight: '600',
  },
  stopWaitingBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  stopWaitingText: {
    fontSize: 10,
    color: '#92400e',
    fontWeight: '600',
  },
});
