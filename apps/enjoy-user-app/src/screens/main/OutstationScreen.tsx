import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Keyboard,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as LocationAPI from 'expo-location';
import type { HomeStackParamList } from '../../navigation/MainNavigator';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'Outstation'>;
type OutstationRouteProp = RouteProp<HomeStackParamList, 'Outstation'>;

interface PopularRoute {
  id: number;
  fromCity: string;
  toCity: string;
  distance: number;
  estimatedDuration: number;
  basePrice: number;
  imageUrl?: string;
}

interface VehicleOption {
  type: 'SEDAN' | 'SUV' | 'PREMIUM';
  name: string;
  perKmRate: number;
  capacity: string;
  icon: string;
}

interface PlaceSuggestion {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

const vehicleOptions: VehicleOption[] = [
  { type: 'SEDAN', name: 'Sedan', perKmRate: 12, capacity: '4 passengers', icon: '\u{1F699}' },
  { type: 'SUV', name: 'SUV', perKmRate: 16, capacity: '6 passengers', icon: '\u{1F690}' },
  { type: 'PREMIUM', name: 'Premium', perKmRate: 20, capacity: '4 passengers', icon: '\u2728' },
];

const popularRoutes: PopularRoute[] = [
  { id: 1, fromCity: 'Delhi', toCity: 'Agra', distance: 230, estimatedDuration: 240, basePrice: 2760 },
  { id: 2, fromCity: 'Delhi', toCity: 'Jaipur', distance: 280, estimatedDuration: 300, basePrice: 3360 },
  { id: 3, fromCity: 'Mumbai', toCity: 'Pune', distance: 150, estimatedDuration: 180, basePrice: 1800 },
  { id: 4, fromCity: 'Bangalore', toCity: 'Mysore', distance: 150, estimatedDuration: 180, basePrice: 1800 },
  { id: 5, fromCity: 'Chennai', toCity: 'Pondicherry', distance: 170, estimatedDuration: 200, basePrice: 2040 },
];

const cityCoords: Record<string, { latitude: number; longitude: number }> = {
  'Delhi': { latitude: 28.6139, longitude: 77.2090 },
  'Agra': { latitude: 27.1767, longitude: 78.0081 },
  'Jaipur': { latitude: 26.9124, longitude: 75.7873 },
  'Mumbai': { latitude: 19.0760, longitude: 72.8777 },
  'Pune': { latitude: 18.5204, longitude: 73.8567 },
  'Bangalore': { latitude: 12.9716, longitude: 77.5946 },
  'Mysore': { latitude: 12.2958, longitude: 76.6394 },
  'Chennai': { latitude: 13.0827, longitude: 80.2707 },
  'Pondicherry': { latitude: 11.9416, longitude: 79.8083 },
};

const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export default function OutstationScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<OutstationRouteProp>();

  const [tripType, setTripType] = useState<'ONE_WAY' | 'ROUND_TRIP'>('ONE_WAY');
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [departureDate, setDepartureDate] = useState(new Date(Date.now() + 86400000 * 2));
  const [returnDate, setReturnDate] = useState(new Date(Date.now() + 86400000 * 3));
  const [showDeparturePicker, setShowDeparturePicker] = useState(false);
  const [showReturnPicker, setShowReturnPicker] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleOption>(vehicleOptions[0]);
  const [passengers, setPassengers] = useState(1);
  const [loading, setLoading] = useState(false);
  const [fareEstimate, setFareEstimate] = useState<any>(null);
  const [selectedRoute, setSelectedRoute] = useState<PopularRoute | null>(null);
  const [distance, setDistance] = useState<number>(0);

  // Suggestion state
  const [fromSuggestions, setFromSuggestions] = useState<PlaceSuggestion[]>([]);
  const [toSuggestions, setToSuggestions] = useState<PlaceSuggestion[]>([]);
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);
  const [searchingFrom, setSearchingFrom] = useState(false);
  const [searchingTo, setSearchingTo] = useState(false);
  const [fromCoords, setFromCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [toCoords, setToCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const fromSearchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toSearchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Get user's current location on mount
  useEffect(() => {
    (async () => {
      const { status } = await LocationAPI.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await LocationAPI.getCurrentPositionAsync({});
        setFromCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        const results = await LocationAPI.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        if (results?.[0]) {
          setFromCity(results[0].city || results[0].region || 'Current Location');
        }
      }
    })();
  }, []);

  // Handle popular route selection
  useEffect(() => {
    if (selectedRoute) {
      setFromCity(selectedRoute.fromCity);
      setToCity(selectedRoute.toCity);
      setDistance(selectedRoute.distance);
      setFromCoords(cityCoords[selectedRoute.fromCity] || null);
      setToCoords(cityCoords[selectedRoute.toCity] || null);
      calculateFare(selectedRoute.distance);
    }
  }, [selectedRoute, selectedVehicle, tripType, departureDate, returnDate]);

  // Auto-calculate fare when both coords are available (for custom city entries)
  useEffect(() => {
    if (fromCoords && toCoords) {
      const straightLine = haversineDistance(fromCoords.latitude, fromCoords.longitude, toCoords.latitude, toCoords.longitude);
      const roadDist = Math.max(10, Math.round(straightLine * 1.3));
      setDistance(roadDist);
      calculateFare(roadDist);
    }
  }, [fromCoords, toCoords, selectedVehicle, tripType, departureDate, returnDate]);

  const searchPlaces = async (query: string, type: 'from' | 'to') => {
    if (query.length < 2) {
      if (type === 'from') {
        setFromSuggestions([]);
        setShowFromSuggestions(false);
      } else {
        setToSuggestions([]);
        setShowToSuggestions(false);
      }
      return;
    }

    if (type === 'from') setSearchingFrom(true);
    else setSearchingTo(true);

    try {
      const geocodeResults = await LocationAPI.geocodeAsync(query);
      const suggestions: PlaceSuggestion[] = [];

      for (const result of geocodeResults.slice(0, 5)) {
        const reverseResults = await LocationAPI.reverseGeocodeAsync({
          latitude: result.latitude,
          longitude: result.longitude,
        });
        if (reverseResults?.[0]) {
          const r = reverseResults[0];
          const name = r.city || r.district || r.subregion || r.region || query;
          const addressParts = [r.district, r.region, r.country].filter(Boolean);
          suggestions.push({
            name,
            address: addressParts.join(', '),
            latitude: result.latitude,
            longitude: result.longitude,
          });
        }
      }

      if (type === 'from') {
        setFromSuggestions(suggestions);
        setShowFromSuggestions(suggestions.length > 0);
      } else {
        setToSuggestions(suggestions);
        setShowToSuggestions(suggestions.length > 0);
      }
    } catch {
      // Silently handle geocoding errors
    } finally {
      if (type === 'from') setSearchingFrom(false);
      else setSearchingTo(false);
    }
  };

  const handleFromCityChange = (text: string) => {
    setFromCity(text);
    setSelectedRoute(null);
    setFromCoords(null);
    setFareEstimate(null);

    if (fromSearchTimeout.current) clearTimeout(fromSearchTimeout.current);
    fromSearchTimeout.current = setTimeout(() => {
      searchPlaces(text, 'from');
    }, 500);
  };

  const handleToCityChange = (text: string) => {
    setToCity(text);
    setSelectedRoute(null);
    setToCoords(null);
    setFareEstimate(null);

    if (toSearchTimeout.current) clearTimeout(toSearchTimeout.current);
    toSearchTimeout.current = setTimeout(() => {
      searchPlaces(text, 'to');
    }, 500);
  };

  const selectFromSuggestion = (suggestion: PlaceSuggestion) => {
    setFromCity(suggestion.name);
    setFromCoords({ latitude: suggestion.latitude, longitude: suggestion.longitude });
    setFromSuggestions([]);
    setShowFromSuggestions(false);
    Keyboard.dismiss();
  };

  const selectToSuggestion = (suggestion: PlaceSuggestion) => {
    setToCity(suggestion.name);
    setToCoords({ latitude: suggestion.latitude, longitude: suggestion.longitude });
    setToSuggestions([]);
    setShowToSuggestions(false);
    Keyboard.dismiss();
  };

  const calculateFare = (dist: number) => {
    const perKmRate = selectedVehicle.perKmRate;
    const tripDays = tripType === 'ROUND_TRIP' && returnDate
      ? Math.ceil((returnDate.getTime() - departureDate.getTime()) / 86400000) + 1
      : 1;

    const totalDistance = tripType === 'ROUND_TRIP' ? dist * 2 : dist;
    const baseFare = totalDistance * perKmRate;
    const driverAllowance = 650 * tripDays;
    const stateTax = baseFare * 0.09;
    const roundTripDiscount = tripType === 'ROUND_TRIP' ? baseFare * 0.18 : 0;
    const totalFare = baseFare + driverAllowance + stateTax - roundTripDiscount;

    setFareEstimate({
      distance: totalDistance,
      perKmRate,
      baseFare,
      driverAllowance,
      stateTax,
      roundTripDiscount,
      totalFare,
      tripDays,
    });
  };

  const handleSelectRoute = (popularRoute: PopularRoute) => {
    setSelectedRoute(popularRoute);
  };

  const handleBookNow = () => {
    if (!fromCity || !toCity) {
      Alert.alert('Error', 'Please select from and to cities');
      return;
    }

    const minBookingDate = new Date(Date.now() + 86400000);
    if (departureDate < minBookingDate) {
      Alert.alert('Error', 'Outstation booking requires minimum 24 hours advance booking');
      return;
    }

    if (tripType === 'ROUND_TRIP' && (!returnDate || returnDate <= departureDate)) {
      Alert.alert('Error', 'Please select a valid return date');
      return;
    }

    navigation.navigate('OutstationBooking', {
      tripType,
      fromCity,
      toCity,
      departureDate: departureDate.toISOString(),
      returnDate: tripType === 'ROUND_TRIP' ? returnDate.toISOString() : undefined,
      vehicleType: selectedVehicle.type,
      passengers,
      fareEstimate,
      routeId: selectedRoute?.id,
      distance,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  const renderSuggestions = (
    suggestions: PlaceSuggestion[],
    searching: boolean,
    onSelect: (s: PlaceSuggestion) => void,
  ) => {
    if (searching) {
      return (
        <View style={styles.suggestionsContainer}>
          <View style={styles.suggestionItem}>
            <ActivityIndicator size="small" color="#2563eb" />
            <Text style={[styles.suggestionName, { marginLeft: 12 }]}>Searching...</Text>
          </View>
        </View>
      );
    }

    if (suggestions.length === 0) return null;

    return (
      <View style={styles.suggestionsContainer}>
        {suggestions.map((suggestion, index) => (
          <TouchableOpacity
            key={`${suggestion.latitude}-${suggestion.longitude}-${index}`}
            style={[
              styles.suggestionItem,
              index < suggestions.length - 1 && styles.suggestionBorder,
            ]}
            onPress={() => onSelect(suggestion)}
          >
            <Text style={styles.suggestionPin}>{'\u{1F4CD}'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.suggestionName}>{suggestion.name}</Text>
              {suggestion.address ? (
                <Text style={styles.suggestionAddress}>{suggestion.address}</Text>
              ) : null}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Trip Type Toggle */}
        <View style={styles.tripTypeContainer}>
          <TouchableOpacity
            style={[styles.tripTypeButton, tripType === 'ONE_WAY' && styles.tripTypeButtonActive]}
            onPress={() => setTripType('ONE_WAY')}
          >
            <Text style={[styles.tripTypeText, tripType === 'ONE_WAY' && styles.tripTypeTextActive]}>
              One Way
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tripTypeButton, tripType === 'ROUND_TRIP' && styles.tripTypeButtonActive]}
            onPress={() => setTripType('ROUND_TRIP')}
          >
            <Text style={[styles.tripTypeText, tripType === 'ROUND_TRIP' && styles.tripTypeTextActive]}>
              Round Trip
            </Text>
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>10% OFF</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* City Selection */}
        <View style={styles.section}>
          <View style={styles.cityInputContainer}>
            <View style={styles.cityDot} />
            <TextInput
              style={styles.cityInput}
              placeholder="From City"
              value={fromCity}
              onChangeText={handleFromCityChange}
              placeholderTextColor="#9ca3af"
              onFocus={() => {
                if (fromSuggestions.length > 0) setShowFromSuggestions(true);
              }}
              onBlur={() => {
                setTimeout(() => setShowFromSuggestions(false), 200);
              }}
            />
            {searchingFrom && <ActivityIndicator size="small" color="#2563eb" />}
          </View>
          {showFromSuggestions && renderSuggestions(fromSuggestions, searchingFrom, selectFromSuggestion)}
          <View style={styles.cityDivider} />
          <View style={styles.cityInputContainer}>
            <View style={[styles.cityDot, styles.cityDotDrop]} />
            <TextInput
              style={styles.cityInput}
              placeholder="To City"
              value={toCity}
              onChangeText={handleToCityChange}
              placeholderTextColor="#9ca3af"
              onFocus={() => {
                if (toSuggestions.length > 0) setShowToSuggestions(true);
              }}
              onBlur={() => {
                setTimeout(() => setShowToSuggestions(false), 200);
              }}
            />
            {searchingTo && <ActivityIndicator size="small" color="#2563eb" />}
          </View>
          {showToSuggestions && renderSuggestions(toSuggestions, searchingTo, selectToSuggestion)}
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Travel Dates</Text>
          <View style={styles.dateContainer}>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDeparturePicker(true)}
            >
              <Text style={styles.dateLabel}>Departure</Text>
              <Text style={styles.dateValue}>{formatDate(departureDate)}</Text>
            </TouchableOpacity>

            {tripType === 'ROUND_TRIP' && (
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowReturnPicker(true)}
              >
                <Text style={styles.dateLabel}>Return</Text>
                <Text style={styles.dateValue}>{formatDate(returnDate)}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {showDeparturePicker && (
          <DateTimePicker
            value={departureDate}
            mode="date"
            display="default"
            minimumDate={new Date(Date.now() + 86400000)}
            onChange={(event, date) => {
              setShowDeparturePicker(false);
              if (date) {
                setDepartureDate(date);
                if (returnDate <= date) {
                  setReturnDate(new Date(date.getTime() + 86400000));
                }
              }
            }}
          />
        )}

        {showReturnPicker && (
          <DateTimePicker
            value={returnDate}
            mode="date"
            display="default"
            minimumDate={new Date(departureDate.getTime() + 86400000)}
            onChange={(event, date) => {
              setShowReturnPicker(false);
              if (date) setReturnDate(date);
            }}
          />
        )}

        {/* Vehicle Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Vehicle</Text>
          <View style={styles.vehicleContainer}>
            {vehicleOptions.map((vehicle) => (
              <TouchableOpacity
                key={vehicle.type}
                style={[
                  styles.vehicleCard,
                  selectedVehicle.type === vehicle.type && styles.vehicleCardSelected,
                ]}
                onPress={() => {
                  setSelectedVehicle(vehicle);
                  if (distance > 0) calculateFare(distance);
                }}
              >
                <Text style={styles.vehicleIcon}>{vehicle.icon}</Text>
                <Text style={[
                  styles.vehicleName,
                  selectedVehicle.type === vehicle.type && styles.vehicleNameSelected
                ]}>
                  {vehicle.name}
                </Text>
                <Text style={styles.vehicleRate}>Rs.{vehicle.perKmRate}/km</Text>
                <Text style={styles.vehicleCapacity}>{vehicle.capacity}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Popular Routes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popular Routes</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {popularRoutes.map((popularRoute) => (
              <TouchableOpacity
                key={popularRoute.id}
                style={[
                  styles.routeCard,
                  selectedRoute?.id === popularRoute.id && styles.routeCardSelected,
                ]}
                onPress={() => handleSelectRoute(popularRoute)}
              >
                <Text style={styles.routeCities}>
                  {popularRoute.fromCity} {'\u2192'} {popularRoute.toCity}
                </Text>
                <Text style={styles.routeDistance}>{popularRoute.distance} km</Text>
                <Text style={styles.routePrice}>
                  Starting Rs.{popularRoute.basePrice}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Fare Breakdown */}
        {fareEstimate && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fare Breakdown</Text>
            <View style={styles.fareCard}>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Distance</Text>
                <Text style={styles.fareValue}>{fareEstimate.distance} km</Text>
              </View>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>
                  Base Fare ({fareEstimate.distance} km x Rs.{fareEstimate.perKmRate})
                </Text>
                <Text style={styles.fareValue}>Rs.{fareEstimate.baseFare.toFixed(0)}</Text>
              </View>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>
                  Driver Allowance ({fareEstimate.tripDays} day{fareEstimate.tripDays > 1 ? 's' : ''})
                </Text>
                <Text style={styles.fareValue}>Rs.{fareEstimate.driverAllowance}</Text>
              </View>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>State Tax (5%)</Text>
                <Text style={styles.fareValue}>Rs.{fareEstimate.stateTax.toFixed(0)}</Text>
              </View>
              {tripType === 'ROUND_TRIP' && (
                <View style={styles.fareRow}>
                  <Text style={[styles.fareLabel, styles.discountLabel]}>Round Trip Discount (10%)</Text>
                  <Text style={[styles.fareValue, styles.discountValue]}>
                    -Rs.{fareEstimate.roundTripDiscount.toFixed(0)}
                  </Text>
                </View>
              )}
              <View style={styles.fareDivider} />
              <View style={styles.fareRow}>
                <Text style={styles.totalLabel}>Estimated Total</Text>
                <Text style={styles.totalValue}>Rs.{fareEstimate.totalFare.toFixed(0)}</Text>
              </View>
              <Text style={styles.fareNote}>
                * Toll and parking charges extra (as per actual)
              </Text>
            </View>
          </View>
        )}

        {/* Inclusions/Exclusions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What&apos;s Included</Text>
          <View style={styles.inclusionCard}>
            <View style={styles.inclusionItem}>
              <Text style={styles.checkIcon}>V</Text>
              <Text style={styles.inclusionText}>Driver allowance</Text>
            </View>
            <View style={styles.inclusionItem}>
              <Text style={styles.checkIcon}>V</Text>
              <Text style={styles.inclusionText}>Fuel charges</Text>
            </View>
            <View style={styles.inclusionItem}>
              <Text style={styles.checkIcon}>V</Text>
              <Text style={styles.inclusionText}>All applicable taxes</Text>
            </View>
            <View style={styles.inclusionItem}>
              <Text style={styles.checkIcon}>V</Text>
              <Text style={styles.inclusionText}>250 km/day minimum billing</Text>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Exclusions</Text>
          <View style={styles.exclusionCard}>
            <View style={styles.inclusionItem}>
              <Text style={styles.crossIcon}>X</Text>
              <Text style={styles.exclusionText}>Toll charges (as per actual)</Text>
            </View>
            <View style={styles.inclusionItem}>
              <Text style={styles.crossIcon}>X</Text>
              <Text style={styles.exclusionText}>Parking charges (as per actual)</Text>
            </View>
            <View style={styles.inclusionItem}>
              <Text style={styles.crossIcon}>X</Text>
              <Text style={styles.exclusionText}>Night charges (Rs.200 for 10PM-6AM)</Text>
            </View>
            <View style={styles.inclusionItem}>
              <Text style={styles.crossIcon}>X</Text>
              <Text style={styles.exclusionText}>State permits (if applicable)</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Book Now Button */}
      <View style={styles.bottomBar}>
        <View style={styles.priceContainer}>
          {fareEstimate && (
            <>
              <Text style={styles.priceLabel}>Estimated Fare</Text>
              <Text style={styles.priceValue}>Rs.{fareEstimate.totalFare.toFixed(0)}</Text>
            </>
          )}
        </View>
        <TouchableOpacity
          style={[styles.bookButton, !fareEstimate && styles.bookButtonDisabled]}
          onPress={handleBookNow}
          disabled={!fareEstimate || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.bookButtonText}>Book Now</Text>
          )}
        </TouchableOpacity>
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
  tripTypeContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  tripTypeButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  tripTypeButtonActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  tripTypeText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6b7280',
  },
  tripTypeTextActive: {
    color: '#2563eb',
  },
  discountBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#10b981',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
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
  cityInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
  },
  cityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10b981',
    marginRight: 12,
  },
  cityDotDrop: {
    backgroundColor: '#ef4444',
  },
  cityInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  cityDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginLeft: 40,
  },
  dateContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  dateButton: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  dateLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  vehicleContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  vehicleCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  vehicleCardSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  vehicleIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  vehicleName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  vehicleNameSelected: {
    color: '#2563eb',
  },
  vehicleRate: {
    fontSize: 13,
    color: '#10b981',
    fontWeight: '600',
  },
  vehicleCapacity: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 4,
  },
  routeCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    width: 160,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  routeCardSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  routeCities: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  routeDistance: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  routePrice: {
    fontSize: 13,
    color: '#10b981',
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
  fareNote: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 8,
    fontStyle: 'italic',
  },
  inclusionCard: {
    backgroundColor: '#ecfdf5',
    padding: 16,
    borderRadius: 12,
  },
  exclusionCard: {
    backgroundColor: '#fef2f2',
    padding: 16,
    borderRadius: 12,
  },
  inclusionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkIcon: {
    width: 20,
    height: 20,
    textAlign: 'center',
    lineHeight: 20,
    backgroundColor: '#10b981',
    color: '#fff',
    borderRadius: 10,
    fontSize: 12,
    marginRight: 12,
    overflow: 'hidden',
  },
  crossIcon: {
    width: 20,
    height: 20,
    textAlign: 'center',
    lineHeight: 20,
    backgroundColor: '#ef4444',
    color: '#fff',
    borderRadius: 10,
    fontSize: 12,
    marginRight: 12,
    overflow: 'hidden',
  },
  inclusionText: {
    fontSize: 14,
    color: '#065f46',
  },
  exclusionText: {
    fontSize: 14,
    color: '#991b1b',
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
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  priceValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  bookButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  bookButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  suggestionsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    maxHeight: 200,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginTop: 4,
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
  suggestionPin: {
    fontSize: 16,
    marginRight: 12,
  },
});
