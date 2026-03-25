import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { HomeStackParamList } from '../../navigation/MainNavigator';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'OutstationBooking'>;
type BookingRouteProp = RouteProp<HomeStackParamList, 'OutstationBooking'>;

interface BookingDetails {
  id: number;
  status: 'PENDING' | 'CONFIRMED' | 'DRIVER_ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  driverName?: string;
  driverPhone?: string;
  vehicleNumber?: string;
  vehicleModel?: string;
}

export default function OutstationBookingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<BookingRouteProp>();
  const {
    tripType,
    fromCity,
    toCity,
    departureDate,
    returnDate,
    vehicleType,
    passengers,
    fareEstimate,
    routeId,
    distance,
  } = route.params;

  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'UPI' | 'CARD'>('CASH');
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleConfirmBooking = async () => {
    setLoading(true);
    try {
      // Simulated API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock booking response
      setBooking({
        id: Math.floor(Math.random() * 10000),
        status: 'CONFIRMED',
      });

      Alert.alert(
        'Booking Confirmed!',
        'Your outstation ride has been booked successfully. We will assign a driver soon.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = () => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await new Promise(resolve => setTimeout(resolve, 1000));
              navigation.goBack();
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleApplyPromo = () => {
    if (promoCode.trim()) {
      setPromoApplied(true);
      Alert.alert('Promo Applied', 'Promo code applied successfully!');
    }
  };

  const handleCallDriver = () => {
    if (booking?.driverPhone) {
      Alert.alert('Call Driver', `Calling ${booking.driverPhone}`);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return '#2563eb';
      case 'DRIVER_ASSIGNED':
        return '#10b981';
      case 'IN_PROGRESS':
        return '#f59e0b';
      case 'COMPLETED':
        return '#059669';
      case 'CANCELLED':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'Pending Confirmation';
      case 'CONFIRMED':
        return 'Booking Confirmed';
      case 'DRIVER_ASSIGNED':
        return 'Driver Assigned';
      case 'IN_PROGRESS':
        return 'Trip In Progress';
      case 'COMPLETED':
        return 'Trip Completed';
      case 'CANCELLED':
        return 'Cancelled';
      default:
        return status;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Booking Status (if booked) */}
        {booking && (
          <View style={styles.statusCard}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(booking.status) }]}>
              <Text style={styles.statusText}>{getStatusText(booking.status)}</Text>
            </View>
            <Text style={styles.bookingId}>Booking ID: #{booking.id}</Text>
          </View>
        )}

        {/* Trip Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip Details</Text>
          <View style={styles.tripCard}>
            <View style={styles.tripType}>
              <Text style={styles.tripTypeLabel}>
                {tripType === 'ROUND_TRIP' ? 'Round Trip' : 'One Way'}
              </Text>
            </View>

            <View style={styles.routeContainer}>
              <View style={styles.cityInfo}>
                <View style={styles.cityDot} />
                <View>
                  <Text style={styles.cityLabel}>From</Text>
                  <Text style={styles.cityName}>{fromCity}</Text>
                </View>
              </View>
              <View style={styles.routeLine} />
              <View style={styles.cityInfo}>
                <View style={[styles.cityDot, styles.cityDotDrop]} />
                <View>
                  <Text style={styles.cityLabel}>To</Text>
                  <Text style={styles.cityName}>{toCity}</Text>
                </View>
              </View>
            </View>

            <View style={styles.tripMeta}>
              <View style={styles.tripMetaItem}>
                <Text style={styles.tripMetaLabel}>Departure</Text>
                <Text style={styles.tripMetaValue}>{formatDate(departureDate)}</Text>
              </View>
              {tripType === 'ROUND_TRIP' && returnDate && (
                <View style={styles.tripMetaItem}>
                  <Text style={styles.tripMetaLabel}>Return</Text>
                  <Text style={styles.tripMetaValue}>{formatDate(returnDate)}</Text>
                </View>
              )}
              <View style={styles.tripMetaItem}>
                <Text style={styles.tripMetaLabel}>Vehicle</Text>
                <Text style={styles.tripMetaValue}>{vehicleType}</Text>
              </View>
              <View style={styles.tripMetaItem}>
                <Text style={styles.tripMetaLabel}>Passengers</Text>
                <Text style={styles.tripMetaValue}>{passengers}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Driver Details (if assigned) */}
        {booking?.status === 'DRIVER_ASSIGNED' && booking.driverName && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Driver Details</Text>
            <View style={styles.driverCard}>
              <View style={styles.driverAvatar}>
                <Text style={styles.driverAvatarText}>{booking.driverName[0]}</Text>
              </View>
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{booking.driverName}</Text>
                <Text style={styles.vehicleInfo}>
                  {booking.vehicleModel} - {booking.vehicleNumber}
                </Text>
              </View>
              <TouchableOpacity style={styles.callButton} onPress={handleCallDriver}>
                <Text style={styles.callButtonText}>Call</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Fare Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fare Breakdown</Text>
          <View style={styles.fareCard}>
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Distance</Text>
              <Text style={styles.fareValue}>{fareEstimate.distance} km</Text>
            </View>
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Base Fare</Text>
              <Text style={styles.fareValue}>Rs.{fareEstimate.baseFare.toFixed(0)}</Text>
            </View>
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Driver Allowance</Text>
              <Text style={styles.fareValue}>Rs.{fareEstimate.driverAllowance}</Text>
            </View>
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>State Tax</Text>
              <Text style={styles.fareValue}>Rs.{fareEstimate.stateTax.toFixed(0)}</Text>
            </View>
            {tripType === 'ROUND_TRIP' && (
              <View style={styles.fareRow}>
                <Text style={[styles.fareLabel, styles.discountLabel]}>Round Trip Discount</Text>
                <Text style={[styles.fareValue, styles.discountValue]}>
                  -Rs.{fareEstimate.roundTripDiscount.toFixed(0)}
                </Text>
              </View>
            )}
            <View style={styles.fareDivider} />
            <View style={styles.fareRow}>
              <Text style={styles.totalLabel}>Total Fare</Text>
              <Text style={styles.totalValue}>Rs.{fareEstimate.totalFare.toFixed(0)}</Text>
            </View>
          </View>
        </View>

        {/* Promo Code (before booking) */}
        {!booking && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Promo Code</Text>
            <View style={styles.promoContainer}>
              <TextInput
                style={styles.promoInput}
                placeholder="Enter promo code"
                value={promoCode}
                onChangeText={setPromoCode}
                autoCapitalize="characters"
                editable={!promoApplied}
              />
              <TouchableOpacity
                style={[styles.promoButton, promoApplied && styles.promoButtonApplied]}
                onPress={handleApplyPromo}
                disabled={promoApplied}
              >
                <Text style={styles.promoButtonText}>
                  {promoApplied ? 'Applied' : 'Apply'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Payment Method (before booking) */}
        {!booking && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Method</Text>
            <View style={styles.paymentContainer}>
              {(['CASH', 'UPI', 'CARD'] as const).map((method) => (
                <TouchableOpacity
                  key={method}
                  style={[
                    styles.paymentOption,
                    paymentMethod === method && styles.paymentOptionSelected,
                  ]}
                  onPress={() => setPaymentMethod(method)}
                >
                  <Text
                    style={[
                      styles.paymentText,
                      paymentMethod === method && styles.paymentTextSelected,
                    ]}
                  >
                    {method}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Special Instructions (before booking) */}
        {!booking && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Special Instructions (Optional)</Text>
            <TextInput
              style={styles.instructionsInput}
              placeholder="Any special requests for the driver?"
              value={specialInstructions}
              onChangeText={setSpecialInstructions}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
        )}

        {/* Trip Itinerary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip Itinerary</Text>
          <View style={styles.itineraryCard}>
            <View style={styles.itineraryItem}>
              <View style={styles.itineraryDot} />
              <View style={styles.itineraryContent}>
                <Text style={styles.itineraryDay}>Day 1 - {formatDate(departureDate).split(',')[0]}</Text>
                <Text style={styles.itineraryText}>
                  Driver pickup from {fromCity}. Drive to {toCity} ({distance} km, ~{Math.round(distance / 50)} hours)
                </Text>
              </View>
            </View>
            {tripType === 'ROUND_TRIP' && returnDate && (
              <View style={styles.itineraryItem}>
                <View style={styles.itineraryDot} />
                <View style={styles.itineraryContent}>
                  <Text style={styles.itineraryDay}>Return - {formatDate(returnDate).split(',')[0]}</Text>
                  <Text style={styles.itineraryText}>
                    Pickup from {toCity}. Return drive to {fromCity}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Terms */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Important Information</Text>
          <View style={styles.termsCard}>
            <Text style={styles.termsItem}>
              * Driver will report 30 minutes before departure time
            </Text>
            <Text style={styles.termsItem}>
              * Toll and parking charges to be paid as per actual
            </Text>
            <Text style={styles.termsItem}>
              * Night charges (Rs.200) applicable for 10 PM - 6 AM driving
            </Text>
            <Text style={styles.termsItem}>
              * Minimum 250 km/day billing applies
            </Text>
            <Text style={styles.termsItem}>
              * Cancellation 24 hours before: Full refund
            </Text>
            <Text style={styles.termsItem}>
              * Cancellation within 24 hours: 50% charges apply
            </Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomBar}>
        {!booking ? (
          <>
            <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelButtonText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirmBooking}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.confirmButtonText}>Confirm Booking</Text>
              )}
            </TouchableOpacity>
          </>
        ) : booking.status !== 'COMPLETED' && booking.status !== 'CANCELLED' ? (
          <>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelBooking}>
              <Text style={styles.cancelButtonText}>Cancel Booking</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.trackButton}
              onPress={() => Alert.alert('Track', 'Track feature coming soon')}
            >
              <Text style={styles.trackButtonText}>Track Driver</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={[styles.confirmButton, { flex: 1 }]}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.confirmButtonText}>Back to Home</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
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
  statusCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 8,
  },
  statusText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  bookingId: {
    fontSize: 14,
    color: '#6b7280',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  tripCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  tripType: {
    alignSelf: 'flex-start',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    marginBottom: 16,
  },
  tripTypeLabel: {
    color: '#2563eb',
    fontWeight: '600',
    fontSize: 12,
  },
  routeContainer: {
    marginBottom: 16,
  },
  cityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cityDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10b981',
    marginRight: 12,
  },
  cityDotDrop: {
    backgroundColor: '#ef4444',
  },
  cityLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  cityName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  routeLine: {
    width: 2,
    height: 24,
    backgroundColor: '#e5e7eb',
    marginLeft: 6,
    marginVertical: 4,
  },
  tripMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  tripMetaItem: {
    minWidth: '45%',
  },
  tripMetaLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  tripMetaValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  driverCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  driverAvatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  vehicleInfo: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  callButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  callButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  fareCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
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
  discountLabel: {
    color: '#10b981',
  },
  discountValue: {
    color: '#10b981',
  },
  fareDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2563eb',
  },
  promoContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  promoInput: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 14,
  },
  promoButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    justifyContent: 'center',
    borderRadius: 12,
  },
  promoButtonApplied: {
    backgroundColor: '#10b981',
  },
  promoButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  paymentContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentOption: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  paymentOptionSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  paymentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  paymentTextSelected: {
    color: '#2563eb',
  },
  instructionsInput: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    fontSize: 14,
    height: 100,
  },
  itineraryCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  itineraryItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  itineraryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2563eb',
    marginRight: 12,
    marginTop: 4,
  },
  itineraryContent: {
    flex: 1,
  },
  itineraryDay: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  itineraryText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  termsCard: {
    backgroundColor: '#fef3c7',
    padding: 16,
    borderRadius: 12,
  },
  termsItem: {
    fontSize: 13,
    color: '#92400e',
    marginBottom: 8,
    lineHeight: 18,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  cancelButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    flex: 2,
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  trackButton: {
    flex: 2,
    backgroundColor: '#10b981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  trackButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
