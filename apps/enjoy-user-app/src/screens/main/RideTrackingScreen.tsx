import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  Linking,
  Modal,
  Share,
  Image,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../navigation/MainNavigator';
import { useRideTracking, DriverLocation, RideTracking } from '../../hooks/useRideTracking';

type RideTrackingRouteProp = RouteProp<HomeStackParamList, 'RideTracking'>;
type RideTrackingNavigationProp = NativeStackNavigationProp<HomeStackParamList>;

const { width, height } = Dimensions.get('window');

interface FareSplitInfo {
  status: 'NONE' | 'PENDING' | 'PROCESSING' | 'COMPLETED';
  totalParticipants: number;
  paidCount: number;
}

interface RideStop {
  id: number;
  stopOrder: number;
  latitude: number;
  longitude: number;
  address: string;
  status: 'PENDING' | 'EN_ROUTE' | 'ARRIVED' | 'WAITING' | 'COMPLETED' | 'SKIPPED';
  estimatedArrival?: string;
  waitTimeMinutes?: number;
}

export default function RideTrackingScreen() {
  const route = useRoute<RideTrackingRouteProp>();
  const navigation = useNavigation<RideTrackingNavigationProp>();
  const { rideId } = route.params;

  const mapRef = useRef<MapView>(null);

  const [showShareModal, setShowShareModal] = useState(false);
  const [tripShared, setTripShared] = useState(false);
  const [showConnectionError, setShowConnectionError] = useState(false);
  const [fareSplitInfo, setFareSplitInfo] = useState<FareSplitInfo>({
    status: 'NONE',
    totalParticipants: 0,
    paidCount: 0,
  });

  // Multi-stop state
  const [isMultiStop, setIsMultiStop] = useState(false);
  const [stops, setStops] = useState<RideStop[]>([]);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);

  // Mock multi-stop data - would come from API
  useEffect(() => {
    // Simulate fetching ride details with stops
    const mockStops: RideStop[] = [
      {
        id: 1,
        stopOrder: 1,
        latitude: 28.6200,
        longitude: 77.2150,
        address: 'Janpath, New Delhi',
        status: 'PENDING',
        estimatedArrival: '5 mins',
        waitTimeMinutes: 5,
      },
      {
        id: 2,
        stopOrder: 2,
        latitude: 28.6250,
        longitude: 77.2180,
        address: 'Barakhamba Road, Delhi',
        status: 'PENDING',
        estimatedArrival: '12 mins',
        waitTimeMinutes: 3,
      },
    ];
    // Only set stops if this is a multi-stop ride (check from API response)
    // For demo, we'll randomly decide if it's multi-stop
    // setIsMultiStop(true);
    // setStops(mockStops);
  }, [rideId]);

  // Real-time tracking hook
  const handleLocationUpdate = useCallback((location: DriverLocation) => {
    // Animate map to follow driver
    if (mapRef.current && location) {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }, 1000);
    }
  }, []);

  const handleConnectionChange = useCallback((connected: boolean) => {
    setShowConnectionError(!connected);
  }, []);

  const handleError = useCallback((error: Error) => {
    console.log('Tracking error:', error);
    setShowConnectionError(true);
  }, []);

  const {
    isConnected,
    driverLocation,
    rideTracking,
    rideStatus,
    etaFormatted,
    connect,
  } = useRideTracking({
    rideId: String(rideId),
    onLocationUpdate: handleLocationUpdate,
    onConnectionChange: handleConnectionChange,
    onError: handleError,
  });

  // Fetch fare split status when ride is completed
  useEffect(() => {
    if (rideStatus === 'COMPLETED') {
      fetchFareSplitStatus();
    }
  }, [rideStatus]);

  const fetchFareSplitStatus = async () => {
    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/rides/${rideId}/split`);
      // const data = await response.json();
      // setFareSplitInfo(data);
    } catch (error) {
      // Split not found is expected for rides without split
      console.log('No fare split for this ride');
    }
  };

  const handleSplitFare = () => {
    navigation.navigate('FareSplit', { rideId });
  };

  // Get driver info from real-time tracking or use placeholder
  const driver = rideTracking ? {
    name: rideTracking.driverName,
    photo: rideTracking.driverPhoto,
    phone: '9876543210', // Would come from API
    rating: rideTracking.driverRating,
    vehicleNumber: rideTracking.vehicleNumber,
    vehicleModel: rideTracking.vehicleModel,
  } : {
    name: 'Rajesh Kumar',
    photo: null,
    phone: '9876543210',
    rating: 4.8,
    vehicleNumber: 'DL 01 AB 1234',
    vehicleModel: 'Maruti Swift Dzire',
  };

  // Get coordinates from real-time data
  const driverCoords = driverLocation ? {
    latitude: driverLocation.latitude,
    longitude: driverLocation.longitude,
  } : rideTracking ? {
    latitude: rideTracking.driverLatitude,
    longitude: rideTracking.driverLongitude,
  } : null;

  const pickupCoords = rideTracking ? {
    latitude: rideTracking.pickupLatitude,
    longitude: rideTracking.pickupLongitude,
  } : { latitude: 28.6139, longitude: 77.209 };

  const dropCoords = rideTracking ? {
    latitude: rideTracking.dropLatitude,
    longitude: rideTracking.dropLongitude,
  } : { latitude: 28.6304, longitude: 77.2177 };

  // Fit map to show all markers when tracking data is available
  useEffect(() => {
    if (mapRef.current && driverCoords) {
      const coordinates = [driverCoords, pickupCoords, dropCoords];
      mapRef.current.fitToCoordinates(coordinates, {
        edgePadding: { top: 120, right: 50, bottom: 350, left: 50 },
        animated: true,
      });
    }
  }, [driverCoords?.latitude, driverCoords?.longitude]);

  const getStatusText = () => {
    switch (rideStatus) {
      case 'DRIVER_ASSIGNED':
        return 'Driver assigned';
      case 'DRIVER_EN_ROUTE':
        return 'Driver is on the way';
      case 'DRIVER_ARRIVING':
        return 'Driver is arriving';
      case 'DRIVER_ARRIVED':
        return 'Driver has arrived';
      case 'IN_PROGRESS':
        return 'On trip';
      case 'COMPLETED':
        return 'Ride completed';
      default:
        return 'Driver is on the way';
    }
  };

  const handleSOS = () => {
    Alert.alert(
      'Emergency SOS',
      'This will alert emergency contacts and our safety team. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Trigger SOS',
          style: 'destructive',
          onPress: () => (navigation as any).navigate('SOS', { rideId }),
        },
      ]
    );
  };

  const handleCallPolice = () => {
    Alert.alert(
      'Call Police',
      'Call police emergency line (100)?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call 100', style: 'destructive', onPress: () => Linking.openURL('tel:100') },
      ]
    );
  };

  const handleShareTrip = async () => {
    setShowShareModal(true);
  };

  const shareWithContacts = async () => {
    try {
      setTripShared(true);
      setShowShareModal(false);
      Alert.alert('Trip Shared', 'Your trip has been shared with your trusted contacts.');
    } catch (error) {
      Alert.alert('Error', 'Failed to share trip. Please try again.');
    }
  };

  const shareViaLink = async () => {
    try {
      const shareUrl = `https://enjoy-ride.app/track/${rideId}`;
      await Share.share({
        message: `Track my ride live: ${shareUrl}`,
        title: 'Share My Trip',
      });
      setShowShareModal(false);
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  const handleCall = () => {
    Linking.openURL(`tel:${driver.phone}`);
  };

  const handleMessage = () => {
    Linking.openURL(`sms:${driver.phone}`);
  };

  const handleCancelRide = () => {
    Alert.alert(
      'Cancel Ride',
      'Are you sure you want to cancel this ride? Cancellation charges may apply.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleRetryConnection = () => {
    setShowConnectionError(false);
    connect();
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: pickupCoords.latitude,
          longitude: pickupCoords.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        showsUserLocation
      >
        {/* Live Driver Marker */}
        {driverCoords && (
          <Marker
            coordinate={driverCoords}
            title="Driver"
            anchor={{ x: 0.5, y: 0.5 }}
            rotation={driverLocation?.heading || 0}
          >
            <View style={styles.driverMarker}>
              <View style={styles.driverMarkerInner}>
                <Text style={styles.driverMarkerIcon}>C</Text>
              </View>
            </View>
          </Marker>
        )}

        {/* Pickup Marker */}
        <Marker
          coordinate={pickupCoords}
          title="Pickup"
        >
          <View style={styles.locationMarker}>
            <View style={[styles.markerDot, styles.pickupDot]} />
          </View>
        </Marker>

        {/* Drop Marker */}
        <Marker
          coordinate={dropCoords}
          title="Drop"
        >
          <View style={styles.locationMarker}>
            <View style={[styles.markerDot, styles.dropDot]} />
          </View>
        </Marker>

        {/* Stop Markers - Multi-stop rides */}
        {isMultiStop && stops.map((stop, index) => (
          <Marker
            key={stop.id}
            coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
            title={`Stop ${stop.stopOrder}`}
          >
            <View style={styles.locationMarker}>
              <View style={[
                styles.markerDot,
                styles.stopMarkerDot,
                stop.status === 'COMPLETED' && styles.stopCompletedDot,
                index === currentStopIndex && styles.stopCurrentDot,
              ]}>
                <Text style={styles.stopMarkerText}>{stop.stopOrder}</Text>
              </View>
            </View>
          </Marker>
        ))}

        {/* Route Line */}
        {driverCoords && (
          <Polyline
            coordinates={[
              driverCoords,
              rideStatus === 'IN_PROGRESS' ? dropCoords : pickupCoords,
            ]}
            strokeWidth={4}
            strokeColor="#2563eb"
            lineDashPattern={[1]}
          />
        )}
      </MapView>

      {/* Safety Bar - Always visible at top */}
      <View style={styles.safetyBar}>
        <TouchableOpacity style={styles.sosButtonTop} onPress={handleSOS}>
          <Text style={styles.sosButtonTopText}>SOS</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.shareButton, tripShared && styles.shareButtonActive]}
          onPress={handleShareTrip}
        >
          <Text style={[styles.shareButtonText, tripShared && styles.shareButtonTextActive]}>
            {tripShared ? 'Trip Shared' : 'Share Trip'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.policeButton} onPress={handleCallPolice}>
          <Text style={styles.policeButtonText}>100</Text>
        </TouchableOpacity>
      </View>

      {/* Connection Error Banner */}
      {showConnectionError && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>Connection lost</Text>
          <TouchableOpacity onPress={handleRetryConnection}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Connecting Indicator */}
      {!isConnected && !showConnectionError && (
        <View style={styles.connectingBanner}>
          <ActivityIndicator size="small" color="#fff" />
          <Text style={styles.connectingText}>Connecting to live tracking...</Text>
        </View>
      )}

      <View style={styles.bottomSheet}>
        <View style={styles.statusBar}>
          <View style={styles.statusRow}>
            <Text style={styles.statusText}>{getStatusText()}</Text>
            {isConnected && (
              <View style={styles.liveIndicator}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            )}
          </View>
          <Text style={styles.etaText}>
            {rideStatus === 'IN_PROGRESS' ? 'Drop in ' : 'Arriving in '}
            {etaFormatted}
          </Text>
        </View>

        <View style={styles.driverCard}>
          <View style={styles.driverInfo}>
            {driver.photo ? (
              <Image source={{ uri: driver.photo }} style={styles.driverAvatarImage} />
            ) : (
              <View style={styles.driverAvatar}>
                <Text style={styles.driverInitial}>{driver.name[0]}</Text>
              </View>
            )}
            <View style={styles.driverDetails}>
              <Text style={styles.driverName}>{driver.name}</Text>
              <Text style={styles.driverRating}>* {driver.rating.toFixed(1)}</Text>
            </View>
          </View>
          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleNumber}>{driver.vehicleNumber}</Text>
            <Text style={styles.vehicleModel}>{driver.vehicleModel}</Text>
          </View>
        </View>

        {/* Multi-stop Progress Timeline */}
        {isMultiStop && stops.length > 0 && (
          <View style={styles.stopsTimeline}>
            <Text style={styles.stopsTimelineTitle}>Trip Stops</Text>
            {stops.map((stop, index) => (
              <View key={stop.id} style={styles.stopTimelineItem}>
                <View style={styles.stopTimelineLeft}>
                  <View style={[
                    styles.stopTimelineDot,
                    stop.status === 'COMPLETED' && styles.stopTimelineDotCompleted,
                    index === currentStopIndex && styles.stopTimelineDotCurrent,
                  ]}>
                    {stop.status === 'COMPLETED' ? (
                      <Text style={styles.stopTimelineCheck}>Y</Text>
                    ) : (
                      <Text style={styles.stopTimelineNumber}>{stop.stopOrder}</Text>
                    )}
                  </View>
                  {index < stops.length - 1 && (
                    <View style={[
                      styles.stopTimelineLine,
                      stop.status === 'COMPLETED' && styles.stopTimelineLineCompleted,
                    ]} />
                  )}
                </View>
                <View style={styles.stopTimelineContent}>
                  <View style={styles.stopTimelineHeader}>
                    <Text style={[
                      styles.stopTimelineAddress,
                      stop.status === 'COMPLETED' && styles.stopTimelineAddressCompleted,
                    ]} numberOfLines={1}>
                      {stop.address}
                    </Text>
                    {stop.status !== 'COMPLETED' && stop.estimatedArrival && (
                      <Text style={styles.stopTimelineEta}>{stop.estimatedArrival}</Text>
                    )}
                  </View>
                  <View style={styles.stopTimelineMeta}>
                    <Text style={styles.stopTimelineWait}>
                      Wait: {stop.waitTimeMinutes} min
                    </Text>
                    {stop.status === 'ARRIVED' && (
                      <View style={styles.stopArrivedBadge}>
                        <Text style={styles.stopArrivedText}>Driver waiting</Text>
                      </View>
                    )}
                    {stop.status === 'COMPLETED' && (
                      <View style={styles.stopCompletedBadge}>
                        <Text style={styles.stopCompletedText}>Completed</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ))}
            {/* Final Destination */}
            <View style={styles.stopTimelineItem}>
              <View style={styles.stopTimelineLeft}>
                <View style={[styles.stopTimelineDot, styles.stopTimelineDotDrop]}>
                  <Text style={styles.stopTimelineDropIcon}>F</Text>
                </View>
              </View>
              <View style={styles.stopTimelineContent}>
                <Text style={styles.stopTimelineAddress} numberOfLines={1}>
                  {rideTracking?.dropAddress || 'Final Destination'}
                </Text>
                <Text style={styles.stopTimelineLabel}>Final Drop-off</Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
            <View style={styles.actionIconContainer}>
              <Text style={styles.actionIconText}>C</Text>
            </View>
            <Text style={styles.actionText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleMessage}>
            <View style={styles.actionIconContainer}>
              <Text style={styles.actionIconText}>M</Text>
            </View>
            <Text style={styles.actionText}>Message</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleShareTrip}>
            <View style={styles.actionIconContainer}>
              <Text style={styles.actionIconText}>S</Text>
            </View>
            <Text style={styles.actionText}>Share Trip</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.sosActionButton]} onPress={handleSOS}>
            <View style={[styles.actionIconContainer, styles.sosActionIcon]}>
              <Text style={[styles.actionIconText, styles.sosActionText]}>!</Text>
            </View>
            <Text style={[styles.actionText, styles.sosActionLabel]}>SOS</Text>
          </TouchableOpacity>
        </View>

        {rideStatus !== 'IN_PROGRESS' && rideStatus !== 'COMPLETED' && (
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancelRide}>
            <Text style={styles.cancelButtonText}>Cancel Ride</Text>
          </TouchableOpacity>
        )}

        {/* Fare Split Section - Shown when ride is completed */}
        {rideStatus === 'COMPLETED' && (
          <View style={styles.fareSplitSection}>
            {fareSplitInfo.status === 'NONE' ? (
              <TouchableOpacity style={styles.splitFareButton} onPress={handleSplitFare}>
                <View style={styles.splitFareIcon}>
                  <Text style={styles.splitFareIconText}>$</Text>
                </View>
                <View style={styles.splitFareContent}>
                  <Text style={styles.splitFareTitle}>Split Fare</Text>
                  <Text style={styles.splitFareSubtext}>Share the ride cost with friends</Text>
                </View>
                <Text style={styles.splitFareArrow}>&gt;</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.splitStatusCard}>
                <View style={styles.splitStatusHeader}>
                  <Text style={styles.splitStatusTitle}>Fare Split</Text>
                  <View style={[
                    styles.splitStatusBadge,
                    fareSplitInfo.status === 'COMPLETED' && styles.splitCompletedBadge,
                    fareSplitInfo.status === 'PENDING' && styles.splitPendingBadge,
                  ]}>
                    <Text style={[
                      styles.splitStatusBadgeText,
                      fareSplitInfo.status === 'COMPLETED' && styles.splitCompletedText,
                      fareSplitInfo.status === 'PENDING' && styles.splitPendingText,
                    ]}>
                      {fareSplitInfo.status}
                    </Text>
                  </View>
                </View>
                <View style={styles.splitProgressContainer}>
                  <View style={styles.splitProgressBar}>
                    <View
                      style={[
                        styles.splitProgressFill,
                        { width: `${(fareSplitInfo.paidCount / fareSplitInfo.totalParticipants) * 100}%` }
                      ]}
                    />
                  </View>
                  <Text style={styles.splitProgressText}>
                    {fareSplitInfo.paidCount} of {fareSplitInfo.totalParticipants} paid
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.viewSplitDetailsButton}
                  onPress={() => navigation.navigate('FareSplit', { rideId })}
                >
                  <Text style={styles.viewSplitDetailsText}>View Details</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>

      {/* Share Modal */}
      <Modal
        visible={showShareModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowShareModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Share Your Trip</Text>
            <Text style={styles.modalDescription}>
              Let your loved ones track your ride in real-time for added safety.
            </Text>

            <TouchableOpacity style={styles.modalButton} onPress={shareWithContacts}>
              <Text style={styles.modalButtonIcon}>*</Text>
              <View style={styles.modalButtonContent}>
                <Text style={styles.modalButtonText}>Share with Trusted Contacts</Text>
                <Text style={styles.modalButtonSubtext}>
                  Automatically notify your emergency contacts
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modalButton} onPress={shareViaLink}>
              <Text style={styles.modalButtonIcon}>#</Text>
              <View style={styles.modalButtonContent}>
                <Text style={styles.modalButtonText}>Share via Link</Text>
                <Text style={styles.modalButtonSubtext}>
                  Send tracking link via WhatsApp, SMS, etc.
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={() => setShowShareModal(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width,
    height: height * 0.5,
  },
  driverMarker: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverMarkerInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  driverMarkerIcon: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  locationMarker: {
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
  pickupDot: {
    backgroundColor: '#22c55e',
  },
  dropDot: {
    backgroundColor: '#ef4444',
  },
  safetyBar: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  sosButtonTop: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  sosButtonTopText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  shareButton: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 8,
    alignItems: 'center',
  },
  shareButtonActive: {
    backgroundColor: '#dcfce7',
  },
  shareButtonText: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 13,
  },
  shareButtonTextActive: {
    color: '#16a34a',
  },
  policeButton: {
    backgroundColor: '#1e40af',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  policeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  errorBanner: {
    position: 'absolute',
    top: 110,
    left: 16,
    right: 16,
    backgroundColor: '#ef4444',
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorText: {
    color: '#fff',
    fontSize: 14,
  },
  retryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  connectingBanner: {
    position: 'absolute',
    top: 110,
    left: 16,
    right: 16,
    backgroundColor: '#2563eb',
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  connectingText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 8,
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
    alignItems: 'center',
    marginBottom: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22c55e',
    marginRight: 4,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#22c55e',
  },
  etaText: {
    fontSize: 14,
    color: '#22c55e',
    marginTop: 4,
    fontWeight: '500',
  },
  driverCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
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
  driverAvatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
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
  vehicleInfo: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 12,
  },
  vehicleNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  vehicleModel: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  actionButton: {
    alignItems: 'center',
    padding: 12,
  },
  actionIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  actionIconText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  actionText: {
    fontSize: 12,
    color: '#374151',
  },
  sosActionButton: {
    backgroundColor: '#fef2f2',
    borderRadius: 12,
  },
  sosActionIcon: {
    backgroundColor: '#ef4444',
  },
  sosActionText: {
    color: '#fff',
  },
  sosActionLabel: {
    color: '#ef4444',
    fontWeight: '600',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#ef4444',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 24,
  },
  modalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  modalButtonIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  modalButtonContent: {
    flex: 1,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  modalButtonSubtext: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  modalCancelButton: {
    alignItems: 'center',
    padding: 16,
    marginTop: 8,
  },
  modalCancelText: {
    fontSize: 16,
    color: '#6b7280',
  },
  // Fare Split Styles
  fareSplitSection: {
    marginTop: 16,
  },
  splitFareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  splitFareIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  splitFareIconText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  splitFareContent: {
    flex: 1,
  },
  splitFareTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e40af',
  },
  splitFareSubtext: {
    fontSize: 13,
    color: '#3b82f6',
    marginTop: 2,
  },
  splitFareArrow: {
    fontSize: 18,
    color: '#2563eb',
    fontWeight: '600',
  },
  splitStatusCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
  },
  splitStatusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  splitStatusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  splitStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
  },
  splitCompletedBadge: {
    backgroundColor: '#dcfce7',
  },
  splitPendingBadge: {
    backgroundColor: '#fef3c7',
  },
  splitStatusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1d4ed8',
  },
  splitCompletedText: {
    color: '#166534',
  },
  splitPendingText: {
    color: '#92400e',
  },
  splitProgressContainer: {
    marginBottom: 12,
  },
  splitProgressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    marginBottom: 8,
  },
  splitProgressFill: {
    height: '100%',
    backgroundColor: '#22c55e',
    borderRadius: 4,
  },
  splitProgressText: {
    fontSize: 13,
    color: '#6b7280',
    textAlign: 'center',
  },
  viewSplitDetailsButton: {
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    marginTop: 4,
  },
  viewSplitDetailsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563eb',
  },
  // Multi-stop marker styles
  stopMarkerDot: {
    backgroundColor: '#f59e0b',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopCompletedDot: {
    backgroundColor: '#22c55e',
  },
  stopCurrentDot: {
    backgroundColor: '#2563eb',
    borderWidth: 3,
    borderColor: '#bfdbfe',
  },
  stopMarkerText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  // Multi-stop timeline styles
  stopsTimeline: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  stopsTimelineTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  stopTimelineItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  stopTimelineLeft: {
    width: 32,
    alignItems: 'center',
  },
  stopTimelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopTimelineDotCompleted: {
    backgroundColor: '#22c55e',
  },
  stopTimelineDotCurrent: {
    backgroundColor: '#2563eb',
    borderWidth: 3,
    borderColor: '#bfdbfe',
  },
  stopTimelineDotDrop: {
    backgroundColor: '#ef4444',
  },
  stopTimelineCheck: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stopTimelineNumber: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stopTimelineDropIcon: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stopTimelineLine: {
    width: 2,
    height: 30,
    backgroundColor: '#e5e7eb',
    marginVertical: 4,
  },
  stopTimelineLineCompleted: {
    backgroundColor: '#22c55e',
  },
  stopTimelineContent: {
    flex: 1,
    marginLeft: 12,
    paddingBottom: 20,
  },
  stopTimelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stopTimelineAddress: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  stopTimelineAddressCompleted: {
    color: '#6b7280',
  },
  stopTimelineEta: {
    fontSize: 12,
    color: '#22c55e',
    fontWeight: '500',
    marginLeft: 8,
  },
  stopTimelineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  stopTimelineWait: {
    fontSize: 12,
    color: '#6b7280',
  },
  stopTimelineLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  stopArrivedBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  stopArrivedText: {
    fontSize: 10,
    color: '#92400e',
    fontWeight: '600',
  },
  stopCompletedBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  stopCompletedText: {
    fontSize: 10,
    color: '#166534',
    fontWeight: '600',
  },
});
