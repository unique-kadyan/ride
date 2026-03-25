import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  Keyboard,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, MapPressEvent } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as LocationAPI from 'expo-location';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/MainNavigator';
import { useLocationValidation } from '../../../shared/context/LocationValidationContext';
import apiClient from '../../../shared/services/apiClient';
import { GpsSpoofingError } from '../../../shared/services';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRideStore } from '../../store/rideStore';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'ScheduleRide'>;
type ScheduleRideRouteProp = RouteProp<HomeStackParamList, 'ScheduleRide'>;

const vehicleTypes = [
  { id: 'MINI', name: 'Mini', description: 'Economical rides', iconName: 'car-outline' as const, multiplier: 1, seats: '4 seats' },
  { id: 'SEDAN', name: 'Sedan', description: 'Comfortable rides', iconName: 'car' as const, multiplier: 1.5, seats: '4 seats' },
  { id: 'SUV', name: 'SUV', description: 'Spacious rides', iconName: 'car-sport' as const, multiplier: 2, seats: '6 seats' },
  { id: 'PREMIUM', name: 'Premium', description: 'Luxury rides', iconName: 'diamond' as const, multiplier: 3, seats: '4 seats' },
];

const popularPlaces = [
  { name: 'Airport', icon: 'airplane' as const, query: 'Airport' },
  { name: 'Railway Station', icon: 'train' as const, query: 'Railway Station' },
  { name: 'Bus Stand', icon: 'bus' as const, query: 'Bus Stand' },
  { name: 'Hospital', icon: 'medkit' as const, query: 'Hospital' },
  { name: 'Mall', icon: 'cart' as const, query: 'Shopping Mall' },
  { name: 'Metro', icon: 'subway' as const, query: 'Metro Station' },
  { name: 'Temple', icon: 'star' as const, query: 'Temple' },
  { name: 'Market', icon: 'storefront' as const, query: 'Market' },
];

const SCHEDULE_PREMIUM_PERCENT = 10; 

export default function ScheduleRideScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScheduleRideRouteProp>();
  const { pickup, destination: routeDestination } = route.params || {};
  const { addRide } = useRideStore();

  const {
    location,
    isLoading: locationLoading,
    isMocked,
    validateLocationForAction,
    showSpoofingAlert,
  } = useLocationValidation();

  const [destination, setDestination] = useState(routeDestination?.address || '');
  const [destinationCoords, setDestinationCoords] = useState<{ latitude: number; longitude: number } | null>(
    routeDestination ? { latitude: routeDestination.lat, longitude: routeDestination.lng } : null
  );
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [reverseGeoLoading, setReverseGeoLoading] = useState(false);
  const mapRef = useRef<MapView>(null);

  const [pickupText, setPickupText] = useState(pickup?.address || 'Current Location');
  const [pickupCoords, setPickupCoords] = useState<{ latitude: number; longitude: number } | null>(
    pickup ? { latitude: pickup.lat, longitude: pickup.lng } : null
  );
  const [editingPickup, setEditingPickup] = useState(false);
  const [showPickupMapPicker, setShowPickupMapPicker] = useState(false);
  const [pickupReverseGeoLoading, setPickupReverseGeoLoading] = useState(false);
  const [pickupSuggestions, setPickupSuggestions] = useState<{ name: string; address: string; latitude: number; longitude: number; }[]>([]);
  const [showPickupSuggestions, setShowPickupSuggestions] = useState(false);
  const [searchingPickup, setSearchingPickup] = useState(false);
  const pickupSearchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pickupMapRef = useRef<MapView>(null);

  interface Suggestion { name: string; address: string; latitude: number; longitude: number; }
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [selectedVehicle, setSelectedVehicle] = useState('SEDAN');
  const [loading, setLoading] = useState(false);

  const [scheduledDate, setScheduledDate] = useState(() => {
    const now = new Date();
    now.setHours(now.getHours() + 2); 
    now.setMinutes(0);
    return now;
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const minDate = new Date();
  minDate.setHours(minDate.getHours() + 1); 

  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 7);

  const onDateChange = useCallback((event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const newDate = new Date(scheduledDate);
      newDate.setFullYear(selectedDate.getFullYear());
      newDate.setMonth(selectedDate.getMonth());
      newDate.setDate(selectedDate.getDate());
      setScheduledDate(newDate);
    }
  }, [scheduledDate]);

  const onTimeChange = useCallback((event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      const newDate = new Date(scheduledDate);
      newDate.setHours(selectedTime.getHours());
      newDate.setMinutes(selectedTime.getMinutes());
      setScheduledDate(newDate);
    }
  }, [scheduledDate]);

  const formatDate = (date: Date) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short'
      });
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Search for place suggestions as user types
  const searchPlaces = useCallback(async (query: string) => {
    if (query.trim().length < 2) { setSuggestions([]); setShowSuggestions(false); return; }
    setSearchingPlaces(true);
    try {
      const results = await LocationAPI.geocodeAsync(query);
      if (results && results.length > 0) {
        const placeSuggestions: Suggestion[] = [];
        for (const result of results.slice(0, 5)) {
          try {
            const rev = await LocationAPI.reverseGeocodeAsync({ latitude: result.latitude, longitude: result.longitude });
            if (rev && rev.length > 0) {
              const addr = rev[0];
              placeSuggestions.push({
                name: addr.name || addr.street || query,
                address: [addr.district || addr.subregion, addr.city, addr.region, addr.country].filter(Boolean).join(', '),
                latitude: result.latitude, longitude: result.longitude,
              });
            } else {
              placeSuggestions.push({ name: query, address: `${result.latitude.toFixed(4)}, ${result.longitude.toFixed(4)}`, latitude: result.latitude, longitude: result.longitude });
            }
          } catch {
            placeSuggestions.push({ name: query, address: `${result.latitude.toFixed(4)}, ${result.longitude.toFixed(4)}`, latitude: result.latitude, longitude: result.longitude });
          }
        }
        setSuggestions(placeSuggestions);
        setShowSuggestions(placeSuggestions.length > 0);
      } else { setSuggestions([]); setShowSuggestions(false); }
    } catch { setSuggestions([]); } finally { setSearchingPlaces(false); }
  }, []);

  const handleDestinationChange = (text: string) => {
    setDestination(text);
    if (!text) { setDestinationCoords(null); setSuggestions([]); setShowSuggestions(false); }
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => searchPlaces(text), 500);
  };

  const selectSuggestion = (s: Suggestion) => {
    setDestination(s.name + (s.address ? ', ' + s.address : ''));
    setDestinationCoords({ latitude: s.latitude, longitude: s.longitude });
    setShowSuggestions(false); setSuggestions([]); Keyboard.dismiss();
  };

  // Search pickup suggestions
  const searchPickupPlaces = useCallback(async (query: string) => {
    if (query.trim().length < 2) { setPickupSuggestions([]); setShowPickupSuggestions(false); return; }
    setSearchingPickup(true);
    try {
      const results = await LocationAPI.geocodeAsync(query);
      if (results && results.length > 0) {
        const placeSuggestions: Suggestion[] = [];
        for (const result of results.slice(0, 5)) {
          try {
            const rev = await LocationAPI.reverseGeocodeAsync({ latitude: result.latitude, longitude: result.longitude });
            if (rev && rev.length > 0) {
              const addr = rev[0];
              placeSuggestions.push({ name: addr.name || addr.street || query, address: [addr.district || addr.subregion, addr.city, addr.region].filter(Boolean).join(', '), latitude: result.latitude, longitude: result.longitude });
            }
          } catch { placeSuggestions.push({ name: query, address: `${result.latitude.toFixed(4)}, ${result.longitude.toFixed(4)}`, latitude: result.latitude, longitude: result.longitude }); }
        }
        setPickupSuggestions(placeSuggestions);
        setShowPickupSuggestions(placeSuggestions.length > 0);
      } else { setPickupSuggestions([]); setShowPickupSuggestions(false); }
    } catch { setPickupSuggestions([]); } finally { setSearchingPickup(false); }
  }, []);

  const handlePickupChange = (text: string) => {
    setPickupText(text);
    if (!text) { setPickupCoords(null); setPickupSuggestions([]); setShowPickupSuggestions(false); }
    if (pickupSearchTimeout.current) clearTimeout(pickupSearchTimeout.current);
    pickupSearchTimeout.current = setTimeout(() => searchPickupPlaces(text), 500);
  };

  const selectPickupSuggestion = (s: Suggestion) => {
    setPickupText(s.name + (s.address ? ', ' + s.address : ''));
    setPickupCoords({ latitude: s.latitude, longitude: s.longitude });
    setShowPickupSuggestions(false); setPickupSuggestions([]); setEditingPickup(false); Keyboard.dismiss();
  };

  const handlePickupMapPress = async (e: MapPressEvent) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setPickupCoords({ latitude, longitude });
    setPickupReverseGeoLoading(true);
    try {
      const results = await LocationAPI.reverseGeocodeAsync({ latitude, longitude });
      if (results && results.length > 0) {
        const addr = results[0];
        const parts = [addr.name, addr.street, addr.district || addr.subregion, addr.city, addr.region].filter(Boolean);
        setPickupText(parts.join(', ') || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      } else { setPickupText(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`); }
    } catch { setPickupText(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`); }
    finally { setPickupReverseGeoLoading(false); }
  };

  const searchPopularPlace = (query: string) => {
    const userCity = pickupText?.includes(',') ? pickupText.split(',').pop()?.trim() : '';
    const fullQuery = userCity ? `${query} ${userCity}` : query;
    handleDestinationChange(fullQuery);
  };

  // Handle map tap to set destination marker
  const handleMapPress = async (e: MapPressEvent) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setDestinationCoords({ latitude, longitude });
    setReverseGeoLoading(true);
    try {
      const results = await LocationAPI.reverseGeocodeAsync({ latitude, longitude });
      if (results && results.length > 0) {
        const addr = results[0];
        const parts = [addr.name, addr.street, addr.district || addr.subregion, addr.city, addr.region].filter(Boolean);
        setDestination(parts.join(', ') || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      } else {
        setDestination(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      }
    } catch (error) {
      console.log('Reverse geocode failed:', error);
      setDestination(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
    } finally {
      setReverseGeoLoading(false);
    }
  };

  const validateScheduledTime = () => {
    const now = new Date();
    const minAllowed = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now

    if (scheduledDate < minAllowed) {
      Alert.alert('Invalid Time', 'Scheduled rides must be at least 1 hour in advance');
      return false;
    }

    if (scheduledDate > maxDate) {
      Alert.alert('Invalid Date', 'Scheduled rides cannot be more than 7 days in advance');
      return false;
    }

    return true;
  };

  const handleScheduleRide = async () => {
    if (!destination) {
      Alert.alert('Enter Destination', 'Please enter your drop location to continue');
      return;
    }

    if (!validateScheduledTime()) {
      return;
    }

    // Validate location before booking
    const locationValid = await validateLocationForAction();
    if (!locationValid) {
      return;
    }

    if (isMocked) {
      showSpoofingAlert('GPS spoofing detected. Please disable any mock location apps to continue.');
      return;
    }

    setLoading(true);
    try {
      const pickupLat = pickupCoords?.latitude || pickup?.lat || location?.latitude || 28.6139;
      const pickupLng = pickupCoords?.longitude || pickup?.lng || location?.longitude || 77.209;

      const response = await apiClient.post('/api/rides/schedule', {
        userId: 1, // Would come from auth context
        vehicleType: selectedVehicle,
        pickupLatitude: pickupLat,
        pickupLongitude: pickupLng,
        pickupAddress: pickupText || pickup?.address || 'Current Location',
        dropLatitude: destinationCoords?.latitude || 28.6304,
        dropLongitude: destinationCoords?.longitude || 77.2177,
        dropAddress: destination,
        scheduledPickupTime: scheduledDate.toISOString(),
        paymentMethod: 'CASH',
      });

      Alert.alert(
        'Ride Scheduled!',
        `Your ride has been scheduled for ${formatDate(scheduledDate)} at ${formatTime(scheduledDate)}.\n\nEstimated Fare: ₹${response.data.estimatedFare}\n\nWe'll assign a driver 30 minutes before pickup.`,
        [
          {
            text: 'View Scheduled Rides',
            onPress: () => navigation.navigate('MyScheduledRides' as any),
          },
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      if (error instanceof GpsSpoofingError) {
        showSpoofingAlert(error.message);
      } else if (__DEV__) {
        const pickupLat = pickupCoords?.latitude || pickup?.lat || location?.latitude || 28.6139;
        const pickupLng = pickupCoords?.longitude || pickup?.lng || location?.longitude || 77.209;
        addRide({
          id: Date.now().toString(),
          pickupAddress: pickupText || pickup?.address || 'Current Location',
          dropAddress: destination,
          pickupLat,
          pickupLng,
          dropLat: destinationCoords?.latitude || 28.6304,
          dropLng: destinationCoords?.longitude || 77.2177,
          vehicleType: selectedVehicle,
          fare: totalFare,
          distance: estimatedDistance,
          status: 'SCHEDULED',
          paymentMethod: 'CASH',
          createdAt: new Date().toISOString(),
        });
        Alert.alert(
          'Ride Scheduled!',
          `Your ride has been scheduled for ${formatDate(scheduledDate)} at ${formatTime(scheduledDate)}.\n\nEstimated Fare: ₹${totalFare.toLocaleString('en-IN')}\nDistance: ~${estimatedDistance >= 1000 ? (estimatedDistance / 1000).toFixed(1) + 'K' : estimatedDistance} km\n\nWe'll assign a driver 30 minutes before pickup.`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert(
          'Scheduling Failed',
          error.response?.data?.message || 'Unable to schedule ride. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Calculate distance using coordinates (Haversine formula) - returns km
  const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const estimateDistance = (): number => {
    if (destinationCoords) {
      const pickupLat = pickupCoords?.latitude || pickup?.lat || location?.latitude || 28.6139;
      const pickupLng = pickupCoords?.longitude || pickup?.lng || location?.longitude || 77.209;
      const straightLine = haversineDistance(pickupLat, pickupLng, destinationCoords.latitude, destinationCoords.longitude);
      return Math.max(1, Math.round(straightLine * 1.3));
    }
    if (!destination || destination.trim().length === 0) return 5;
    return 10;
  };

  const getPerKmRate = (dist: number) => {
    if (dist <= 10) return 14;
    if (dist <= 50) return 12;
    if (dist <= 200) return 10;
    if (dist <= 500) return 9;
    return 8;
  };

  const selectedVehicleData = vehicleTypes.find(v => v.id === selectedVehicle);
  const estimatedDistance = estimateDistance();
  const perKmRate = getPerKmRate(estimatedDistance);
  const baseFare = 50 + estimatedDistance * perKmRate;
  const fareWithoutPremium = Math.round(baseFare * (selectedVehicleData?.multiplier || 1));
  const schedulePremium = Math.round((fareWithoutPremium * SCHEDULE_PREMIUM_PERCENT) / 100);
  const totalFare = fareWithoutPremium + schedulePremium;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Info */}
      <View style={styles.headerCard}>
        <Ionicons name="calendar" size={24} color="#2563eb" style={{ marginRight: 10 }} />
        <View>
          <Text style={styles.headerTitle}>Schedule Your Ride</Text>
          <Text style={styles.headerSubtitle}>Book in advance</Text>
        </View>
      </View>

      {/* Date & Time Selection */}
      <View style={styles.scheduleCard}>
        <Text style={styles.sectionTitle}>When do you want to ride?</Text>

        <View style={styles.dateTimeRow}>
          <TouchableOpacity
            style={styles.dateTimeButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={24} color="#2563eb" style={{ marginRight: 12 }} />
            <View style={styles.dateTimeTextContainer}>
              <Text style={styles.dateTimeLabel}>Date</Text>
              <Text style={styles.dateTimeValue}>{formatDate(scheduledDate)}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dateTimeButton}
            onPress={() => setShowTimePicker(true)}
          >
            <Ionicons name="time-outline" size={24} color="#2563eb" style={{ marginRight: 12 }} />
            <View style={styles.dateTimeTextContainer}>
              <Text style={styles.dateTimeLabel}>Time</Text>
              <Text style={styles.dateTimeValue}>{formatTime(scheduledDate)}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <View style={styles.pickerContainer}>
            <DateTimePicker
              value={scheduledDate}
              mode="date"
              display="spinner"
              onChange={onDateChange}
              minimumDate={minDate}
              maximumDate={maxDate}
              textColor="#111827"
              themeVariant="light"
              style={{ height: 160, backgroundColor: '#fff' }}
            />
            <TouchableOpacity style={styles.pickerDoneButton} onPress={() => setShowDatePicker(false)}>
              <Text style={styles.pickerDoneText}>Done</Text>
            </TouchableOpacity>
          </View>
        )}

        {showTimePicker && (
          <View style={styles.pickerContainer}>
            <DateTimePicker
              value={scheduledDate}
              mode="time"
              display="spinner"
              onChange={onTimeChange}
              minuteInterval={15}
              textColor="#111827"
              themeVariant="light"
              style={{ height: 160, backgroundColor: '#fff' }}
            />
            <TouchableOpacity style={styles.pickerDoneButton} onPress={() => setShowTimePicker(false)}>
              <Text style={styles.pickerDoneText}>Done</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Location Card */}
      <View style={styles.locationCard}>
        <Text style={styles.sectionTitle}>Trip Details</Text>

        <View style={styles.locationRow}>
          <View style={styles.locationIconContainer}>
            <View style={styles.pickupDot} />
            <View style={styles.locationLine} />
            <View style={styles.dropDot} />
          </View>

          <View style={styles.locationInputs}>
            <View style={styles.locationInputWrapper}>
              <Text style={styles.locationLabel}>PICKUP</Text>
              {editingPickup ? (
                <View>
                  <View style={styles.destinationRow}>
                    <TextInput
                      style={[styles.destinationInput, { flex: 1 }]}
                      placeholder="Enter pickup location"
                      placeholderTextColor="#9ca3af"
                      value={pickupText}
                      onChangeText={handlePickupChange}
                      autoFocus
                      onFocus={() => { if (pickupSuggestions.length > 0) setShowPickupSuggestions(true); }}
                    />
                    {searchingPickup && <ActivityIndicator size="small" color="#2563eb" style={{ marginRight: 6 }} />}
                    <TouchableOpacity
                      style={styles.mapPickerButton}
                      onPress={() => { setShowPickupMapPicker(!showPickupMapPicker); setShowPickupSuggestions(false); }}
                    >
                      <Ionicons name={showPickupMapPicker ? 'keypad' : 'map'} size={18} color="#2563eb" />
                    </TouchableOpacity>
                  </View>
                  {pickupReverseGeoLoading && (
                    <View style={styles.geoLoadingRow}>
                      <ActivityIndicator size="small" color="#2563eb" />
                      <Text style={styles.geoLoadingText}>Getting address...</Text>
                    </View>
                  )}
                  {showPickupSuggestions && pickupSuggestions.length > 0 && (
                    <View style={styles.suggestionsContainer}>
                      {pickupSuggestions.map((suggestion, index) => (
                        <TouchableOpacity
                          key={index}
                          style={[styles.suggestionItem, index < pickupSuggestions.length - 1 && styles.suggestionBorder]}
                          onPress={() => selectPickupSuggestion(suggestion)}
                        >
                          <View style={styles.suggestionIcon}><Ionicons name="location" size={14} color="#2563eb" /></View>
                          <View style={styles.suggestionText}>
                            <Text style={styles.suggestionName} numberOfLines={1}>{suggestion.name}</Text>
                            <Text style={styles.suggestionAddress} numberOfLines={1}>{suggestion.address}</Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                      <TouchableOpacity
                        style={styles.suggestionItem}
                        onPress={() => { setShowPickupSuggestions(false); setShowPickupMapPicker(true); }}
                      >
                        <View style={styles.suggestionIcon}><Ionicons name="map" size={14} color="#2563eb" /></View>
                        <View style={styles.suggestionText}>
                          <Text style={styles.suggestionName}>Pick on map</Text>
                          <Text style={styles.suggestionAddress}>Tap the map to set pickup</Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                  )}
                  {showPickupMapPicker && (
                    <View style={styles.mapPickerContainer}>
                      <Text style={styles.mapPickerHint}>Tap on the map to set your pickup</Text>
                      <MapView
                        ref={pickupMapRef}
                        style={styles.mapPicker}
                        provider={PROVIDER_GOOGLE}
                        initialRegion={{
                          latitude: pickupCoords?.latitude || location?.latitude || 28.6139,
                          longitude: pickupCoords?.longitude || location?.longitude || 77.209,
                          latitudeDelta: 0.02,
                          longitudeDelta: 0.02,
                        }}
                        onPress={handlePickupMapPress}
                        showsUserLocation
                        showsMyLocationButton
                      >
                        {pickupCoords && (
                          <Marker coordinate={pickupCoords} pinColor="green" title="Pickup" description={pickupText} draggable onDragEnd={(e) => handlePickupMapPress(e as MapPressEvent)} />
                        )}
                      </MapView>
                      {pickupCoords && (
                        <TouchableOpacity style={styles.confirmDestButton} onPress={() => { setShowPickupMapPicker(false); setEditingPickup(false); }}>
                          <Text style={styles.confirmDestText}>Confirm Pickup</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              ) : (
                <TouchableOpacity onPress={() => setEditingPickup(true)}>
                  <View style={styles.destinationRow}>
                    <Ionicons name="location" size={16} color="#22c55e" style={{ marginRight: 6 }} />
                    <Text style={[styles.locationText, { flex: 1 }]} numberOfLines={1}>
                      {pickupText}
                    </Text>
                    <Text style={{ fontSize: 12, color: '#2563eb', fontWeight: '600' }}>Change</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.inputDivider} />

            <View style={styles.locationInputWrapper}>
              <Text style={styles.locationLabel}>DROP</Text>
              <View style={styles.destinationRow}>
                <TextInput
                  style={[styles.destinationInput, { flex: 1 }]}
                  placeholder="Where are you going?"
                  placeholderTextColor="#9ca3af"
                  value={destination}
                  onChangeText={handleDestinationChange}
                  onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
                />
                {searchingPlaces && <ActivityIndicator size="small" color="#2563eb" style={{ marginRight: 6 }} />}
                <TouchableOpacity
                  style={styles.mapPickerButton}
                  onPress={() => { setShowMapPicker(!showMapPicker); setShowSuggestions(false); }}
                >
                  <Ionicons name={showMapPicker ? 'keypad' : 'map'} size={18} color="#2563eb" />
                </TouchableOpacity>
              </View>
              {reverseGeoLoading && (
                <View style={styles.geoLoadingRow}>
                  <ActivityIndicator size="small" color="#2563eb" />
                  <Text style={styles.geoLoadingText}>Getting address...</Text>
                </View>
              )}

              {/* Suggestions Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <View style={styles.suggestionsContainer}>
                  {suggestions.map((suggestion, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[styles.suggestionItem, index < suggestions.length - 1 && styles.suggestionBorder]}
                      onPress={() => selectSuggestion(suggestion)}
                    >
                      <View style={styles.suggestionIcon}><Ionicons name="location" size={14} color="#2563eb" /></View>
                      <View style={styles.suggestionText}>
                        <Text style={styles.suggestionName} numberOfLines={1}>{suggestion.name}</Text>
                        <Text style={styles.suggestionAddress} numberOfLines={1}>{suggestion.address}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity
                    style={styles.suggestionItem}
                    onPress={() => { setShowSuggestions(false); setShowMapPicker(true); }}
                  >
                    <View style={styles.suggestionIcon}><Ionicons name="map" size={14} color="#2563eb" /></View>
                    <View style={styles.suggestionText}>
                      <Text style={styles.suggestionName}>Pick on map</Text>
                      <Text style={styles.suggestionAddress}>Select destination on the map</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Popular Places */}
        {!destination && !showMapPicker && (
          <View style={styles.popularPlacesSection}>
            <Text style={styles.popularPlacesTitle}>Popular Places</Text>
            <View style={styles.popularPlacesGrid}>
              {popularPlaces.map((place) => (
                <TouchableOpacity
                  key={place.name}
                  style={styles.popularPlaceChip}
                  onPress={() => searchPopularPlace(place.query)}
                >
                  <Ionicons name={place.icon as any} size={16} color="#2563eb" />
                  <Text style={styles.popularPlaceText}>{place.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Map Destination Picker */}
        {showMapPicker && (
          <View style={styles.mapPickerContainer}>
            <Text style={styles.mapPickerHint}>Tap on the map to set your destination</Text>
            <MapView
              ref={mapRef}
              style={styles.mapPicker}
              provider={PROVIDER_GOOGLE}
              initialRegion={{
                latitude: destinationCoords?.latitude || pickupCoords?.latitude || location?.latitude || 28.6139,
                longitude: destinationCoords?.longitude || pickupCoords?.longitude || location?.longitude || 77.209,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
              onPress={handleMapPress}
              showsUserLocation
              showsMyLocationButton
            >
              {/* Pickup marker */}
              <Marker
                coordinate={{
                  latitude: pickupCoords?.latitude || location?.latitude || 28.6139,
                  longitude: pickupCoords?.longitude || location?.longitude || 77.209,
                }}
                pinColor="green"
                title="Pickup"
                description={pickupText || 'Current Location'}
              />
              {/* Destination marker */}
              {destinationCoords && (
                <Marker
                  coordinate={destinationCoords}
                  pinColor="red"
                  title="Destination"
                  description={destination}
                  draggable
                  onDragEnd={(e) => handleMapPress(e as MapPressEvent)}
                />
              )}
            </MapView>
            {destinationCoords && (
              <TouchableOpacity
                style={styles.confirmDestButton}
                onPress={() => setShowMapPicker(false)}
              >
                <Text style={styles.confirmDestText}>Confirm Destination</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {/* Vehicle Selection */}
      <Text style={styles.sectionTitle}>Choose your ride</Text>

      <View style={styles.vehicleList}>
        {vehicleTypes.map((vehicle) => {
          const isSelected = selectedVehicle === vehicle.id;
          const vehicleFare = Math.round(baseFare * vehicle.multiplier);
          const vehiclePremium = Math.round((vehicleFare * SCHEDULE_PREMIUM_PERCENT) / 100);
          const vehicleTotal = vehicleFare + vehiclePremium;

          return (
            <TouchableOpacity
              key={vehicle.id}
              style={[
                styles.vehicleCard,
                isSelected && styles.vehicleCardSelected,
              ]}
              onPress={() => setSelectedVehicle(vehicle.id)}
              activeOpacity={0.7}
            >
              <View style={[styles.vehicleIconWrapper, isSelected && { backgroundColor: '#dbeafe' }]}>
                <Ionicons name={vehicle.iconName as any} size={24} color={isSelected ? '#2563eb' : '#6b7280'} />
              </View>

              <View style={styles.vehicleInfo}>
                <View style={styles.vehicleNameRow}>
                  <Text style={[styles.vehicleName, isSelected && styles.vehicleNameSelected]}>
                    {vehicle.name}
                  </Text>
                  <Text style={styles.vehicleSeats}>{vehicle.seats}</Text>
                </View>
                <Text style={styles.vehicleDescription}>{vehicle.description}</Text>
              </View>

              <View style={styles.vehiclePriceWrapper}>
                <Text style={[styles.vehiclePrice, isSelected && styles.vehiclePriceSelected]}>
                  ₹{vehicleTotal}
                </Text>
                {isSelected && (
                  <View style={styles.selectedIndicator}>
                    <Text style={styles.selectedCheck}>✓</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Fare Estimate (simplified) */}
      <View style={styles.fareCard}>
        <View style={styles.fareBreakdownRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="navigate-outline" size={14} color="#6b7280" />
            <Text style={styles.fareBreakdownLabel}>~{estimatedDistance} km</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.fareTotalValue}>{'\u20B9'}{totalFare}</Text>
            <Text style={{ fontSize: 11, color: '#6b7280' }}>incl. {SCHEDULE_PREMIUM_PERCENT}% booking fee</Text>
          </View>
        </View>
      </View>

      {/* Schedule Button */}
      <TouchableOpacity
        style={[
          styles.scheduleButton,
          (loading || locationLoading) && styles.scheduleButtonDisabled,
        ]}
        onPress={handleScheduleRide}
        disabled={loading || locationLoading}
        activeOpacity={0.8}
      >
        {loading ? (
          <View style={styles.scheduleButtonContent}>
            <ActivityIndicator color="#fff" size="small" />
            <Text style={styles.scheduleButtonText}>Scheduling...</Text>
          </View>
        ) : (
          <View style={styles.scheduleButtonContent}>
            <Text style={styles.scheduleButtonText}>
              Schedule {selectedVehicleData?.name} for {formatDate(scheduledDate)}
            </Text>
            <Text style={styles.scheduleButtonSubtext}>
              {formatTime(scheduledDate)} • ₹{totalFare}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Book Now Link */}
      <TouchableOpacity
        style={styles.bookNowLink}
        onPress={() => navigation.navigate('BookRide', { pickup })}
      >
        <Text style={styles.bookNowText}>Need a ride now? Book instantly</Text>
      </TouchableOpacity>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 16,
  },
  headerCard: {
    backgroundColor: '#eff6ff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e40af',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#3b82f6',
  },
  scheduleCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateTimeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    padding: 16,
    borderRadius: 12,
  },
  dateTimeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  dateTimeTextContainer: {
    flex: 1,
  },
  dateTimeLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  pickerContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    marginTop: 12,
    overflow: 'hidden',
  },
  pickerDoneButton: {
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  pickerDoneText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563eb',
  },
  dateTimeValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  locationCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  locationRow: {
    flexDirection: 'row',
  },
  locationIconContainer: {
    width: 24,
    alignItems: 'center',
    paddingVertical: 4,
  },
  pickupDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#22c55e',
  },
  locationLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 4,
  },
  dropDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ef4444',
  },
  locationInputs: {
    flex: 1,
    marginLeft: 12,
  },
  locationInputWrapper: {
    paddingVertical: 8,
  },
  locationLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9ca3af',
    letterSpacing: 1,
    marginBottom: 4,
  },
  locationText: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  inputDivider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginVertical: 4,
  },
  destinationInput: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
    paddingVertical: 2,
  },
  destinationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mapPickerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  mapPickerIcon: {
    fontSize: 18,
  },
  geoLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  geoLoadingText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 6,
  },
  mapPickerContainer: {
    marginTop: 12,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  mapPickerHint: {
    textAlign: 'center',
    paddingVertical: 8,
    backgroundColor: '#eff6ff',
    fontSize: 13,
    color: '#2563eb',
    fontWeight: '600',
  },
  mapPicker: {
    width: '100%',
    height: 280,
  },
  confirmDestButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    alignItems: 'center',
  },
  confirmDestText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  suggestionsContainer: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    marginTop: 8,
    maxHeight: 250,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  suggestionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  suggestionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  suggestionPin: {
    fontSize: 14,
  },
  suggestionText: {
    flex: 1,
  },
  suggestionName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  suggestionAddress: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  vehicleList: {
    marginBottom: 24,
  },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  vehicleCardSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  vehicleIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  vehicleIcon: {
    fontSize: 24,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginRight: 8,
  },
  vehicleNameSelected: {
    color: '#2563eb',
  },
  vehicleSeats: {
    fontSize: 12,
    color: '#9ca3af',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  vehicleDescription: {
    fontSize: 13,
    color: '#6b7280',
  },
  vehiclePriceWrapper: {
    alignItems: 'flex-end',
  },
  vehiclePrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  vehiclePriceSelected: {
    color: '#2563eb',
  },
  selectedIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  selectedCheck: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  fareCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  fareCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  fareBreakdown: {
    marginBottom: 16,
  },
  fareBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  fareBreakdownLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fareBreakdownLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  fareBreakdownValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  premiumBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  premiumBadgeText: {
    fontSize: 11,
    color: '#d97706',
    fontWeight: '600',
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#16a34a',
  },
  fareNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 8,
  },
  fareNoteIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  fareNoteText: {
    flex: 1,
    fontSize: 12,
    color: '#6b7280',
  },
  benefitsCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#166534',
    marginBottom: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitIcon: {
    fontSize: 16,
    marginRight: 12,
  },
  benefitText: {
    fontSize: 14,
    color: '#166534',
  },
  scheduleButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  scheduleButtonDisabled: {
    backgroundColor: '#93c5fd',
    shadowOpacity: 0,
  },
  scheduleButtonContent: {
    alignItems: 'center',
  },
  scheduleButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  scheduleButtonSubtext: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginTop: 4,
  },
  bookNowLink: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  bookNowText: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '600',
  },
  bottomPadding: {
    height: 32,
  },
  popularPlacesSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  popularPlacesTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 10,
  },
  popularPlacesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  popularPlaceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  popularPlaceText: {
    fontSize: 12,
    color: '#2563eb',
    fontWeight: '500',
  },
});
