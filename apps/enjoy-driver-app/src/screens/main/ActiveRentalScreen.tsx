import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  ScrollView,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/MainNavigator';

const { width, height } = Dimensions.get('window');

type ActiveRentalRouteProp = RouteProp<HomeStackParamList, 'ActiveRental'>;

type RentalState = 'GOING_TO_PICKUP' | 'ARRIVED' | 'IN_PROGRESS' | 'COMPLETED';

interface RentalDetails {
  id: number;
  riderName: string;
  riderPhone: string;
  pickupAddress: string;
  packageName: string;
  includedHours: number;
  includedKms: number;
  basePrice: number;
  scheduledStartTime: string;
  scheduledEndTime: string;
  actualStartTime?: string;
  actualHours: number;
  actualKms: number;
}

export default function ActiveRentalScreen() {
  const navigation = useNavigation();
  const route = useRoute<ActiveRentalRouteProp>();
  const { rentalId } = route.params;

  const [rentalState, setRentalState] = useState<RentalState>('GOING_TO_PICKUP');
  const [rental, setRental] = useState<RentalDetails>({
    id: rentalId,
    riderName: 'Priya Sharma',
    riderPhone: '9876543210',
    pickupAddress: 'Koramangala, Bangalore',
    packageName: '4 Hours / 40 KM - Sedan',
    includedHours: 4,
    includedKms: 40,
    basePrice: 999,
    scheduledStartTime: new Date().toISOString(),
    scheduledEndTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    actualHours: 0,
    actualKms: 0,
  });

  // Simulate real-time tracking
  useEffect(() => {
    if (rentalState === 'IN_PROGRESS') {
      const interval = setInterval(() => {
        setRental((prev) => ({
          ...prev,
          actualHours: Math.min(prev.actualHours + 0.1, 10),
          actualKms: Math.min(prev.actualKms + 0.5, 100),
        }));
      }, 60000); // Update every minute
      return () => clearInterval(interval);
    }
  }, [rentalState]);

  const handleArrived = () => {
    setRentalState('ARRIVED');
    // TODO: Call API to update status
  };

  const handleStartRental = () => {
    setRentalState('IN_PROGRESS');
    setRental((prev) => ({
      ...prev,
      actualStartTime: new Date().toISOString(),
    }));
    // TODO: Call API to start rental
  };

  const handleCompleteRental = () => {
    Alert.alert(
      'End Rental',
      'Are you sure you want to end this rental? Enter final readings.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Rental',
          onPress: () => {
            setRentalState('COMPLETED');
            // Calculate final fare
            const extraHours = Math.max(0, Math.ceil(rental.actualHours) - rental.includedHours);
            const extraKms = Math.max(0, rental.actualKms - rental.includedKms);
            const extraCharges = extraHours * 150 + extraKms * 15;
            const totalFare = rental.basePrice + extraCharges;

            Alert.alert(
              'Rental Completed!',
              `Base Fare: Rs ${rental.basePrice}\nExtra Charges: Rs ${extraCharges}\n\nTotal Earned: Rs ${totalFare}`,
              [{ text: 'OK', onPress: () => navigation.goBack() }]
            );
          },
        },
      ]
    );
  };

  const getActionButton = () => {
    switch (rentalState) {
      case 'GOING_TO_PICKUP':
        return (
          <TouchableOpacity style={styles.actionButton} onPress={handleArrived}>
            <Text style={styles.actionButtonText}>I&apos;ve Arrived</Text>
          </TouchableOpacity>
        );
      case 'ARRIVED':
        return (
          <TouchableOpacity style={styles.actionButton} onPress={handleStartRental}>
            <Text style={styles.actionButtonText}>Start Rental</Text>
          </TouchableOpacity>
        );
      case 'IN_PROGRESS':
        return (
          <TouchableOpacity
            style={[styles.actionButton, styles.completeButton]}
            onPress={handleCompleteRental}
          >
            <Text style={styles.actionButtonText}>End Rental</Text>
          </TouchableOpacity>
        );
      default:
        return null;
    }
  };

  const getStatusText = () => {
    switch (rentalState) {
      case 'GOING_TO_PICKUP':
        return 'Navigate to pickup location';
      case 'ARRIVED':
        return 'Waiting for rider - Start when ready';
      case 'IN_PROGRESS':
        return 'Rental in progress';
      default:
        return '';
    }
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return '-';
    return new Date(isoString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calculateTimeRemaining = () => {
    if (!rental.scheduledEndTime || rentalState !== 'IN_PROGRESS') return '';
    const endTime = new Date(rental.scheduledEndTime);
    const now = new Date();
    const diff = endTime.getTime() - now.getTime();
    if (diff <= 0) return 'Time limit exceeded';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m remaining`;
  };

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
        {/* Status Bar */}
        <View style={styles.statusBar}>
          <Text style={styles.statusText}>{getStatusText()}</Text>
          {rentalState === 'IN_PROGRESS' && (
            <Text style={styles.timeRemaining}>{calculateTimeRemaining()}</Text>
          )}
        </View>

        {/* Rental Type Badge */}
        <View style={styles.rentalBadge}>
          <Text style={styles.rentalBadgeIcon}>🚘</Text>
          <Text style={styles.rentalBadgeText}>RENTAL BOOKING</Text>
        </View>

        {/* Rider Info */}
        <View style={styles.riderInfo}>
          <View style={styles.riderAvatar}>
            <Text style={styles.riderInitial}>{rental.riderName[0]}</Text>
          </View>
          <View style={styles.riderDetails}>
            <Text style={styles.riderName}>{rental.riderName}</Text>
            <Text style={styles.riderLabel}>Rider</Text>
          </View>
          <TouchableOpacity style={styles.callButton}>
            <Text style={styles.callIcon}>📞</Text>
          </TouchableOpacity>
        </View>

        {/* Pickup Location */}
        <View style={styles.locationRow}>
          <View style={styles.pickupDot} />
          <Text style={styles.locationText} numberOfLines={2}>
            {rental.pickupAddress}
          </Text>
        </View>

        {/* Package Details */}
        <View style={styles.packageCard}>
          <Text style={styles.packageTitle}>Package Details</Text>
          <Text style={styles.packageName}>{rental.packageName}</Text>
          <View style={styles.packageMeta}>
            <Text style={styles.packageMetaItem}>
              🕐 {rental.includedHours} Hours included
            </Text>
            <Text style={styles.packageMetaItem}>
              📍 {rental.includedKms} KM included
            </Text>
          </View>
        </View>

        {/* Usage Tracking (visible during rental) */}
        {rentalState === 'IN_PROGRESS' && (
          <View style={styles.usageCard}>
            <Text style={styles.usageTitle}>Current Usage</Text>
            <View style={styles.usageRow}>
              <View style={styles.usageItem}>
                <Text style={styles.usageLabel}>Time Used</Text>
                <Text style={styles.usageValue}>
                  {rental.actualHours.toFixed(1)}h / {rental.includedHours}h
                </Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(100, (rental.actualHours / rental.includedHours) * 100)}%`,
                        backgroundColor:
                          rental.actualHours > rental.includedHours ? '#ef4444' : '#10b981',
                      },
                    ]}
                  />
                </View>
              </View>
              <View style={styles.usageItem}>
                <Text style={styles.usageLabel}>Distance</Text>
                <Text style={styles.usageValue}>
                  {rental.actualKms.toFixed(1)} km / {rental.includedKms} km
                </Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(100, (rental.actualKms / rental.includedKms) * 100)}%`,
                        backgroundColor:
                          rental.actualKms > rental.includedKms ? '#ef4444' : '#10b981',
                      },
                    ]}
                  />
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Fare Card */}
        <View style={styles.fareCard}>
          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Base Fare</Text>
            <Text style={styles.fareAmount}>Rs {rental.basePrice}</Text>
          </View>
          {rentalState === 'IN_PROGRESS' && (
            <>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Extra Hour Rate</Text>
                <Text style={styles.fareRate}>Rs 150/hr</Text>
              </View>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Extra KM Rate</Text>
                <Text style={styles.fareRate}>Rs 15/km</Text>
              </View>
            </>
          )}
        </View>

        {/* Action Button */}
        {getActionButton()}

        {rentalState !== 'IN_PROGRESS' && (
          <TouchableOpacity style={styles.cancelLink}>
            <Text style={styles.cancelText}>Cancel Rental</Text>
          </TouchableOpacity>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width,
    height: height * 0.35,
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
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '500',
  },
  timeRemaining: {
    fontSize: 13,
    color: '#059669',
    marginTop: 4,
  },
  rentalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 16,
    gap: 6,
  },
  rentalBadgeIcon: {
    fontSize: 16,
  },
  rentalBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400e',
  },
  riderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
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
  callButton: {
    padding: 8,
  },
  callIcon: {
    fontSize: 24,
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
  locationText: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
  },
  packageCard: {
    backgroundColor: '#eff6ff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  packageTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1d4ed8',
    marginBottom: 4,
  },
  packageName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  packageMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  packageMetaItem: {
    fontSize: 13,
    color: '#4b5563',
  },
  usageCard: {
    backgroundColor: '#f9fafb',
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  usageTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  usageRow: {
    gap: 16,
  },
  usageItem: {
    marginBottom: 12,
  },
  usageLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  usageValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  fareCard: {
    backgroundColor: '#f9fafb',
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fareLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  fareAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  fareRate: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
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
  bottomPadding: {
    height: 30,
  },
});
