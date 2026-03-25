import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  Vibration,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/MainNavigator';
import { useLocationValidation } from '../../../shared/context/LocationValidationContext';
import apiClient from '../../../shared/services/apiClient';
import { GpsSpoofingError } from '../../../shared/services';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'RideRequest'>;
type RideRequestRouteProp = RouteProp<HomeStackParamList, 'RideRequest'>;

const TOTAL_TIME = 15;

export default function RideRequestScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RideRequestRouteProp>();
  const { rideId } = route.params;

  const {
    isValidating,
    validationError,
    validateLocation,
  } = useLocationValidation();

  // Mock location data for validation
  const location = { latitude: 0, longitude: 0 };
  const isMocked = false;
  const validateLocationForAction = validateLocation;
  const showSpoofingAlert = () => Alert.alert('Warning', validationError || 'Location validation failed');

  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [accepting, setAccepting] = useState(false);

  // Animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  // Mock ride data - in production, this would come from props/API
  const ride = {
    id: rideId,
    pickupAddress: 'Connaught Place, Delhi',
    dropAddress: 'India Gate, Delhi',
    pickupLat: 28.6315,
    pickupLng: 77.2167,
    distance: 3.5,
    estimatedFare: 150,
    estimatedDuration: 15,
    riderName: 'Priya S.',
    riderRating: 4.7,
    riderTrips: 42,
    womenSafetyMode: true, // Women safety ride
    fareLocked: true, // Transparent fixed pricing
  };

  // Entry animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Vibrate to alert driver
    Vibration.vibrate([0, 200, 100, 200]);
  }, []);

  // Timer countdown
  useEffect(() => {
    // Animate progress bar
    Animated.timing(progressAnim, {
      toValue: 0,
      duration: TOTAL_TIME * 1000,
      useNativeDriver: false,
    }).start();

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigation.goBack();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigation]);

  // Pulse animation for timer when low
  useEffect(() => {
    if (timeLeft <= 5) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [timeLeft]);

  const handleAccept = async () => {
    // Validate location before accepting
    const locationValid = await validateLocationForAction(location.latitude, location.longitude);
    if (!locationValid) {
      return;
    }

    if (isMocked) {
      showSpoofingAlert();
      return;
    }

    setAccepting(true);
    try {
      await apiClient.post(`/rides/${ride.id}/accept`);
      navigation.replace('ActiveRide', { rideId: ride.id });
    } catch (error: unknown) {
      if (error instanceof GpsSpoofingError) {
        showSpoofingAlert();
      } else {
        const axiosError = error as { response?: { data?: { message?: string } } };
        Alert.alert(
          'Error',
          axiosError.response?.data?.message || 'Failed to accept ride. Please try again.'
        );
      }
    } finally {
      setAccepting(false);
    }
  };

  const handleDecline = () => {
    Alert.alert(
      'Decline Ride',
      'Declining affects your cancellation score.\n\n' +
      '• High cancellation rate = fewer ride requests\n' +
      '• 3+ declines in 1 hour = 15 min cooldown\n' +
      '• Your current cancel rate: 2%',
      [
        { text: 'Keep Ride', style: 'cancel' },
        {
          text: 'Decline Anyway',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  const timerColor = timeLeft <= 5 ? '#ef4444' : '#10b981';
  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* Progress Bar */}
      <View style={styles.progressBar}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              width: progressWidth,
              backgroundColor: timerColor,
            },
          ]}
        />
      </View>

      {/* Timer */}
      <View style={styles.timerContainer}>
        <Animated.Text
          style={[
            styles.timerText,
            {
              color: timerColor,
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          {timeLeft}
        </Animated.Text>
        <Text style={styles.timerLabel}>seconds to respond</Text>
      </View>

      {/* Ride Card */}
      <View style={styles.rideCard}>
        {/* Fare Section */}
        <View style={styles.fareSection}>
          <View style={styles.fareWrapper}>
            <Text style={styles.currencySymbol}>₹</Text>
            <Text style={styles.fareAmount}>{ride.estimatedFare}</Text>
          </View>
          <Text style={styles.fareLabel}>Estimated Earnings</Text>
          {/* Ride Badges */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, justifyContent: 'center' }}>
            {ride.fareLocked && (
              <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, gap: 4 }}>
                <Ionicons name="lock-closed" size={10} color="#16a34a" />
                <Text style={{ fontSize: 10, fontWeight: '600', color: '#16a34a' }}>Price Locked</Text>
              </View>
            )}
            {ride.womenSafetyMode && (
              <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#fdf2f8', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, gap: 4 }}>
                <Ionicons name="shield-checkmark" size={10} color="#ec4899" />
                <Text style={{ fontSize: 10, fontWeight: '600', color: '#ec4899' }}>Women Safety</Text>
              </View>
            )}
          </View>
        </View>

        {/* Route Section */}
        <View style={styles.routeSection}>
          <View style={styles.routePoint}>
            <View style={styles.pickupIconWrapper}>
              <View style={styles.pickupDot} />
            </View>
            <View style={styles.routeInfo}>
              <Text style={styles.routeLabel}>PICKUP</Text>
              <Text style={styles.routeAddress} numberOfLines={2}>
                {ride.pickupAddress}
              </Text>
            </View>
          </View>

          <View style={styles.routeConnector}>
            <View style={styles.routeLine} />
            <View style={styles.routeArrow}>
              <Text style={styles.arrowIcon}>↓</Text>
            </View>
          </View>

          <View style={styles.routePoint}>
            <View style={styles.dropIconWrapper}>
              <View style={styles.dropDot} />
            </View>
            <View style={styles.routeInfo}>
              <Text style={styles.routeLabel}>DROP-OFF</Text>
              <Text style={styles.routeAddress} numberOfLines={2}>
                {ride.dropAddress}
              </Text>
            </View>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statIcon}>📍</Text>
            <Text style={styles.statValue}>{ride.distance} km</Text>
            <Text style={styles.statLabel}>Distance</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statIcon}>⏱️</Text>
            <Text style={styles.statValue}>{ride.estimatedDuration} min</Text>
            <Text style={styles.statLabel}>Est. Time</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statIcon}>👤</Text>
            <Text style={styles.statValue}>⭐ {ride.riderRating}</Text>
            <Text style={styles.statLabel}>{ride.riderTrips} trips</Text>
          </View>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.declineButton}
          onPress={handleDecline}
          activeOpacity={0.8}
          disabled={accepting}
        >
          <Text style={styles.declineIcon}>✕</Text>
          <Text style={styles.declineButtonText}>Decline</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.acceptButton, accepting && styles.acceptButtonDisabled]}
          onPress={handleAccept}
          activeOpacity={0.8}
          disabled={accepting}
        >
          {accepting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.acceptIcon}>✓</Text>
              <Text style={styles.acceptButtonText}>Accept</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Tip */}
      <View style={styles.tipContainer}>
        <Text style={styles.tipIcon}>💡</Text>
        <Text style={styles.tipText}>
          Higher acceptance rate means better ride assignments
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 20,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  timerText: {
    fontSize: 64,
    fontWeight: 'bold',
  },
  timerLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  rideCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  fareSection: {
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  fareWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: '600',
    color: '#10b981',
    marginTop: 8,
    marginRight: 4,
  },
  fareAmount: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#10b981',
  },
  fareLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  routeSection: {
    marginBottom: 24,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  pickupIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#dcfce7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  pickupDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#22c55e',
  },
  dropIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  dropDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ef4444',
  },
  routeInfo: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9ca3af',
    letterSpacing: 1,
    marginBottom: 4,
  },
  routeAddress: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
    lineHeight: 22,
  },
  routeConnector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
    marginVertical: 8,
  },
  routeLine: {
    width: 2,
    height: 24,
    backgroundColor: '#e5e7eb',
  },
  routeArrow: {
    marginLeft: 8,
  },
  arrowIcon: {
    fontSize: 14,
    color: '#9ca3af',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  statLabel: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#f3f4f6',
  },
  actions: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 12,
  },
  declineButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#fecaca',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  declineIcon: {
    fontSize: 18,
    color: '#ef4444',
    fontWeight: 'bold',
  },
  declineButtonText: {
    color: '#ef4444',
    fontSize: 18,
    fontWeight: '600',
  },
  acceptButton: {
    flex: 2,
    flexDirection: 'row',
    backgroundColor: '#10b981',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  acceptButtonDisabled: {
    backgroundColor: '#6ee7b7',
    shadowOpacity: 0,
  },
  acceptIcon: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    padding: 12,
    backgroundColor: '#fffbeb',
    borderRadius: 12,
  },
  tipIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  tipText: {
    fontSize: 13,
    color: '#92400e',
  },
});
