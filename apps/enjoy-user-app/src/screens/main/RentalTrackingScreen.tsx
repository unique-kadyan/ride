import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/MainNavigator';

type RentalTrackingRouteProp = RouteProp<HomeStackParamList, 'RentalTracking'>;

const { width, height } = Dimensions.get('window');

type RentalStatus =
  | 'REQUESTED'
  | 'SEARCHING_DRIVER'
  | 'DRIVER_ASSIGNED'
  | 'DRIVER_ARRIVED'
  | 'IN_PROGRESS'
  | 'COMPLETED';

interface RentalBooking {
  id: number;
  status: RentalStatus;
  packageName: string;
  vehicleType: string;
  pickupAddress: string;
  scheduledStartTime: string;
  scheduledEndTime: string;
  actualStartTime?: string;
  includedHours: number;
  includedKms: number;
  totalIncludedHours: number;
  totalIncludedKms: number;
  actualHours: number;
  actualKms: number;
  basePrice: number;
  extraCharges: number;
  totalFare: number;
  driverName?: string;
  driverPhone?: string;
  driverRating?: number;
  vehicleNumber?: string;
}

export default function RentalTrackingScreen() {
  const route = useRoute<RentalTrackingRouteProp>();
  const navigation = useNavigation();
  const { rentalId } = route.params;

  const [loading, setLoading] = useState(true);
  const [rental, setRental] = useState<RentalBooking | null>(null);
  const [extending, setExtending] = useState(false);
  const [ending, setEnding] = useState(false);

  useEffect(() => {
    fetchRentalDetails();
    // Set up polling for real-time updates
    const interval = setInterval(fetchRentalDetails, 10000);
    return () => clearInterval(interval);
  }, [rentalId]);

  const fetchRentalDetails = async () => {
    try {
      // In production, fetch from API
      // const response = await fetch(`/api/rentals/${rentalId}`);
      // const data = await response.json();

      // Mock data
      const mockRental: RentalBooking = {
        id: rentalId,
        status: 'IN_PROGRESS',
        packageName: '4 Hours / 40 KM - Sedan',
        vehicleType: 'SEDAN',
        pickupAddress: 'Koramangala, Bangalore',
        scheduledStartTime: new Date().toISOString(),
        scheduledEndTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
        actualStartTime: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
        includedHours: 4,
        includedKms: 40,
        totalIncludedHours: 4,
        totalIncludedKms: 40,
        actualHours: 2,
        actualKms: 18,
        basePrice: 999,
        extraCharges: 0,
        totalFare: 999,
        driverName: 'Rajesh Kumar',
        driverPhone: '9876543210',
        driverRating: 4.8,
        vehicleNumber: 'KA 01 AB 1234',
      };
      setRental(mockRental);
    } catch (error) {
      console.log('Failed to fetch rental:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExtendRental = () => {
    Alert.alert(
      'Extend Rental',
      'Choose extension option',
      [
        {
          text: 'Add 1 Hour (Rs 150)',
          onPress: () => extendRental(1, 0),
        },
        {
          text: 'Add 2 Hours (Rs 300)',
          onPress: () => extendRental(2, 0),
        },
        {
          text: 'Add 20 KM (Rs 300)',
          onPress: () => extendRental(0, 20),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const extendRental = async (hours: number, kms: number) => {
    setExtending(true);
    try {
      // In production, call API
      await new Promise((resolve) => setTimeout(resolve, 1000));

      Alert.alert(
        'Rental Extended',
        `Added ${hours > 0 ? `${hours} hour(s)` : `${kms} km`} to your rental.`
      );
      fetchRentalDetails();
    } catch (error) {
      Alert.alert('Error', 'Failed to extend rental');
    } finally {
      setExtending(false);
    }
  };

  const handleEndRental = () => {
    Alert.alert(
      'End Rental',
      'Are you sure you want to end this rental? Final charges will be calculated.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Rental',
          style: 'destructive',
          onPress: endRental,
        },
      ]
    );
  };

  const endRental = async () => {
    setEnding(true);
    try {
      // In production, call API
      await new Promise((resolve) => setTimeout(resolve, 1500));

      Alert.alert(
        'Rental Completed',
        `Total fare: Rs ${rental?.totalFare}. Thank you for using our service!`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to end rental');
    } finally {
      setEnding(false);
    }
  };

  const getStatusText = (status: RentalStatus) => {
    switch (status) {
      case 'REQUESTED':
      case 'SEARCHING_DRIVER':
        return 'Finding a driver...';
      case 'DRIVER_ASSIGNED':
        return 'Driver is on the way';
      case 'DRIVER_ARRIVED':
        return 'Driver has arrived';
      case 'IN_PROGRESS':
        return 'Rental in progress';
      case 'COMPLETED':
        return 'Rental completed';
      default:
        return status;
    }
  };

  const getStatusColor = (status: RentalStatus) => {
    switch (status) {
      case 'REQUESTED':
      case 'SEARCHING_DRIVER':
        return '#f59e0b';
      case 'DRIVER_ASSIGNED':
      case 'DRIVER_ARRIVED':
        return '#3b82f6';
      case 'IN_PROGRESS':
        return '#10b981';
      case 'COMPLETED':
        return '#6b7280';
      default:
        return '#6b7280';
    }
  };

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calculateTimeRemaining = () => {
    if (!rental?.scheduledEndTime) return '';
    const endTime = new Date(rental.scheduledEndTime);
    const now = new Date();
    const diff = endTime.getTime() - now.getTime();
    if (diff <= 0) return 'Time exceeded';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m remaining`;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading rental details...</Text>
      </SafeAreaView>
    );
  }

  if (!rental) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Rental not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: 12.9716,
          longitude: 77.5946,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        showsUserLocation
      >
        <Marker
          coordinate={{ latitude: 12.9716, longitude: 77.5946 }}
          title="Pickup"
        />
      </MapView>

      <ScrollView style={styles.bottomSheet} showsVerticalScrollIndicator={false}>
        {/* Status Banner */}
        <View style={[styles.statusBanner, { backgroundColor: getStatusColor(rental.status) + '20' }]}>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor(rental.status) }]} />
          <Text style={[styles.statusText, { color: getStatusColor(rental.status) }]}>
            {getStatusText(rental.status)}
          </Text>
        </View>

        {/* Usage Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Usage</Text>
          <View style={styles.usageContainer}>
            <View style={styles.usageItem}>
              <View style={styles.usageHeader}>
                <Text style={styles.usageLabel}>Time</Text>
                <Text style={styles.usageValue}>
                  {rental.actualHours}h / {rental.totalIncludedHours}h
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(100, (rental.actualHours / rental.totalIncludedHours) * 100)}%`,
                      backgroundColor: rental.actualHours > rental.totalIncludedHours ? '#ef4444' : '#10b981',
                    },
                  ]}
                />
              </View>
            </View>
            <View style={styles.usageItem}>
              <View style={styles.usageHeader}>
                <Text style={styles.usageLabel}>Distance</Text>
                <Text style={styles.usageValue}>
                  {rental.actualKms} km / {rental.totalIncludedKms} km
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(100, (rental.actualKms / rental.totalIncludedKms) * 100)}%`,
                      backgroundColor: rental.actualKms > rental.totalIncludedKms ? '#ef4444' : '#10b981',
                    },
                  ]}
                />
              </View>
            </View>
          </View>
          <Text style={styles.timeRemaining}>{calculateTimeRemaining()}</Text>
        </View>

        {/* Driver Details */}
        {rental.driverName && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Driver Details</Text>
            <View style={styles.driverCard}>
              <View style={styles.driverAvatar}>
                <Text style={styles.driverInitial}>{rental.driverName[0]}</Text>
              </View>
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{rental.driverName}</Text>
                <View style={styles.driverMeta}>
                  <Text style={styles.driverRating}>* {rental.driverRating}</Text>
                  <Text style={styles.vehicleNumber}>{rental.vehicleNumber}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.callButton}>
                <Text style={styles.callIcon}>📞</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Package Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Package</Text>
          <View style={styles.packageCard}>
            <Text style={styles.packageName}>{rental.packageName}</Text>
            <Text style={styles.packageInfo}>
              Includes: {rental.totalIncludedHours} hours, {rental.totalIncludedKms} km
            </Text>
          </View>
        </View>

        {/* Fare Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fare Details</Text>
          <View style={styles.fareCard}>
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Base Fare</Text>
              <Text style={styles.fareValue}>Rs {rental.basePrice}</Text>
            </View>
            {rental.extraCharges > 0 && (
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Extra Charges</Text>
                <Text style={[styles.fareValue, styles.extraCharges]}>
                  + Rs {rental.extraCharges}
                </Text>
              </View>
            )}
            <View style={styles.fareDivider} />
            <View style={styles.fareRow}>
              <Text style={styles.fareTotalLabel}>Current Total</Text>
              <Text style={styles.fareTotalValue}>Rs {rental.totalFare}</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        {rental.status === 'IN_PROGRESS' && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.extendButton}
              onPress={handleExtendRental}
              disabled={extending}
            >
              {extending ? (
                <ActivityIndicator color="#2563eb" />
              ) : (
                <>
                  <Text style={styles.extendIcon}>⏱️</Text>
                  <Text style={styles.extendButtonText}>Extend Rental</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.endButton}
              onPress={handleEndRental}
              disabled={ending}
            >
              {ending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.endButtonText}>End Rental</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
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
  map: {
    width,
    height: height * 0.3,
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 15,
    fontWeight: '600',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  usageContainer: {
    gap: 16,
  },
  usageItem: {},
  usageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  usageLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  usageValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  timeRemaining: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2563eb',
    textAlign: 'center',
    marginTop: 12,
  },
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 14,
    borderRadius: 12,
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverInitial: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  driverInfo: {
    flex: 1,
    marginLeft: 12,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  driverMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  driverRating: {
    fontSize: 13,
    color: '#6b7280',
  },
  vehicleNumber: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500',
  },
  callButton: {
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 25,
  },
  callIcon: {
    fontSize: 24,
  },
  packageCard: {
    backgroundColor: '#f9fafb',
    padding: 14,
    borderRadius: 12,
  },
  packageName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  packageInfo: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  fareCard: {
    backgroundColor: '#f9fafb',
    padding: 14,
    borderRadius: 12,
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  fareLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  fareValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  extraCharges: {
    color: '#ef4444',
  },
  fareDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 8,
  },
  fareTotalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  fareTotalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2563eb',
  },
  extendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  extendIcon: {
    fontSize: 20,
  },
  extendButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563eb',
  },
  endButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  endButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 40,
  },
});
