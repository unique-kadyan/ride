import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Animated,
  Switch,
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
import { api } from '../../../shared/services/apiClient';
import { GpsSpoofingError } from '../../../shared/services';
import { useRideStore } from '../../store/rideStore';
import PriceLockBadge from '../../../shared/components/PriceLockBadge';
import FareBreakdown from '../../../shared/components/FareBreakdown';
import InsuranceBadge from '../../../shared/components/InsuranceBadge';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'BookRide'>;
type BookRideRouteProp = RouteProp<HomeStackParamList, 'BookRide'>;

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

export default function BookRideScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<BookRideRouteProp>();
  const { pickup, destination: routeDestination } = route.params || {};

  const {
    location,
    isLoading: locationLoading,
    isMocked,
    networkType,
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
  const { addRide } = useRideStore();

  // Editable pickup state
  const [pickupText, setPickupText] = useState(pickup?.address || 'Current Location');
  const [pickupCoords, setPickupCoords] = useState<{ latitude: number; longitude: number } | null>(
    pickup ? { latitude: pickup.lat, longitude: pickup.lng } : null
  );
  const [editingPickup, setEditingPickup] = useState(false);
  const [showPickupMapPicker, setShowPickupMapPicker] = useState(false);
  const [pickupReverseGeoLoading, setPickupReverseGeoLoading] = useState(false);
  const [pickupSuggestions, setPickupSuggestions] = useState<Suggestion[]>([]);
  const [showPickupSuggestions, setShowPickupSuggestions] = useState(false);
  const [searchingPickup, setSearchingPickup] = useState(false);
  const pickupSearchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pickupMapRef = useRef<MapView>(null);

  // Book for someone else state
  const [bookForOther, setBookForOther] = useState(false);
  const [riderName, setRiderName] = useState('');
  const [riderPhone, setRiderPhone] = useState('');

  // Suggestion dropdown state
  interface Suggestion {
    name: string;
    address: string;
    latitude: number;
    longitude: number;
  }
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [selectedVehicle, setSelectedVehicle] = useState('SEDAN');
  const [loading, setLoading] = useState(false);
  const [estimatedFare, setEstimatedFare] = useState<number | null>(null);

  // Payment method state
  type PaymentMethodType = 'UPI' | 'CARD' | 'WALLET' | 'CASH';
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<{
    method: PaymentMethodType;
    cardId?: string;
    upiVpa?: string;
    cardLastFour?: string;
  }>({ method: 'CASH' });
  const [walletBalance, setWalletBalance] = useState<number>(500);

  // Corporate/Business ride state
  const [isBusinessRide, setIsBusinessRide] = useState(false);
  const [corporateAccount, setCorporateAccount] = useState<any | null>(null);
  const [corporatePurpose, setCorporatePurpose] = useState('');
  const [corporateProjectCode, setCorporateProjectCode] = useState('');
  const [corporateLoading, setCorporateLoading] = useState(false);
  const [policyWarnings, setPolicyWarnings] = useState<string[]>([]);
  const [policyViolations, setPolicyViolations] = useState<string[]>([]);

  // Pool ride state
  const [isPoolRide, setIsPoolRide] = useState(false);
  const [poolSearching, setPoolSearching] = useState(false);
  const [availablePools, setAvailablePools] = useState<any[]>([]);
  const [poolSavings, setPoolSavings] = useState<{ min: number; max: number } | null>(null);
  const [selectedPool, setSelectedPool] = useState<any | null>(null);

  // Multi-stop state
  interface Stop {
    id: string;
    address: string;
    latitude: number;
    longitude: number;
    waitTimeMinutes: number;
  }
  const [stops, setStops] = useState<Stop[]>([]);
  const [showAddStop, setShowAddStop] = useState(false);
  const [newStopAddress, setNewStopAddress] = useState('');
  const [newStopWaitTime, setNewStopWaitTime] = useState(5);
  const MAX_STOPS = 3;
  const STOP_CHARGE = 30;
  const WAIT_CHARGE_PER_MIN = 2;
  const FREE_WAIT_MINUTES = 3;

  // More options toggle
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  // Animation for vehicle selection
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();
  }, [selectedVehicle]);

  // Check if user is a corporate employee on mount
  useEffect(() => {
    checkCorporateEmployee();
  }, []);

  const checkCorporateEmployee = async () => {
    try {
      const response = await api.getCorporateEmployee(); // Would come from auth context
      if (response.data) {
        setCorporateAccount(response.data);
      }
    } catch (error) {
      // User is not a corporate employee, that's fine
      setCorporateAccount(null);
    }
  };

  // Search for place suggestions as user types
  const searchPlaces = useCallback(async (query: string) => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    setSearchingPlaces(true);
    try {
      const results = await LocationAPI.geocodeAsync(query);
      if (results && results.length > 0) {
        const placeSuggestions: Suggestion[] = [];
        for (const result of results.slice(0, 5)) {
          try {
            const reverseResults = await LocationAPI.reverseGeocodeAsync({
              latitude: result.latitude,
              longitude: result.longitude,
            });
            if (reverseResults && reverseResults.length > 0) {
              const addr = reverseResults[0];
              const name = addr.name || addr.street || query;
              const parts = [addr.district || addr.subregion, addr.city, addr.region, addr.country].filter(Boolean);
              placeSuggestions.push({
                name,
                address: parts.join(', '),
                latitude: result.latitude,
                longitude: result.longitude,
              });
            } else {
              placeSuggestions.push({
                name: query,
                address: `${result.latitude.toFixed(4)}, ${result.longitude.toFixed(4)}`,
                latitude: result.latitude,
                longitude: result.longitude,
              });
            }
          } catch {
            placeSuggestions.push({
              name: query,
              address: `${result.latitude.toFixed(4)}, ${result.longitude.toFixed(4)}`,
              latitude: result.latitude,
              longitude: result.longitude,
            });
          }
        }
        setSuggestions(placeSuggestions);
        setShowSuggestions(placeSuggestions.length > 0);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.log('Place search failed:', error);
      setSuggestions([]);
    } finally {
      setSearchingPlaces(false);
    }
  }, []);

  // Search pickup suggestions
  const searchPickupPlaces = useCallback(async (query: string) => {
    if (query.trim().length < 2) {
      setPickupSuggestions([]);
      setShowPickupSuggestions(false);
      return;
    }
    setSearchingPickup(true);
    try {
      const results = await LocationAPI.geocodeAsync(query);
      if (results && results.length > 0) {
        const placeSuggestions: Suggestion[] = [];
        for (const result of results.slice(0, 5)) {
          try {
            const reverseResults = await LocationAPI.reverseGeocodeAsync({
              latitude: result.latitude,
              longitude: result.longitude,
            });
            if (reverseResults && reverseResults.length > 0) {
              const addr = reverseResults[0];
              const name = addr.name || addr.street || query;
              const parts = [addr.district || addr.subregion, addr.city, addr.region].filter(Boolean);
              placeSuggestions.push({ name, address: parts.join(', '), latitude: result.latitude, longitude: result.longitude });
            }
          } catch {
            placeSuggestions.push({ name: query, address: `${result.latitude.toFixed(4)}, ${result.longitude.toFixed(4)}`, latitude: result.latitude, longitude: result.longitude });
          }
        }
        setPickupSuggestions(placeSuggestions);
        setShowPickupSuggestions(placeSuggestions.length > 0);
      } else {
        setPickupSuggestions([]);
        setShowPickupSuggestions(false);
      }
    } catch {
      setPickupSuggestions([]);
    } finally {
      setSearchingPickup(false);
    }
  }, []);

  const handlePickupChange = (text: string) => {
    setPickupText(text);
    if (!text) {
      setPickupCoords(null);
      setPickupSuggestions([]);
      setShowPickupSuggestions(false);
    }
    if (pickupSearchTimeout.current) clearTimeout(pickupSearchTimeout.current);
    pickupSearchTimeout.current = setTimeout(() => searchPickupPlaces(text), 500);
  };

  const selectPickupSuggestion = (suggestion: Suggestion) => {
    setPickupText(suggestion.name + (suggestion.address ? ', ' + suggestion.address : ''));
    setPickupCoords({ latitude: suggestion.latitude, longitude: suggestion.longitude });
    setShowPickupSuggestions(false);
    setPickupSuggestions([]);
    setEditingPickup(false);
    Keyboard.dismiss();
  };

  // Handle map tap to set pickup marker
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
      } else {
        setPickupText(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      }
    } catch {
      setPickupText(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
    } finally {
      setPickupReverseGeoLoading(false);
    }
  };

  // Search popular place by category
  const searchPopularPlace = (query: string) => {
    const userCity = pickupText?.includes(',') ? pickupText.split(',').pop()?.trim() : '';
    const fullQuery = userCity ? `${query} ${userCity}` : query;
    handleDestinationChange(fullQuery);
  };

  const handleDestinationChange = (text: string) => {
    setDestination(text);
    if (!text) {
      setDestinationCoords(null);
      setSuggestions([]);
      setShowSuggestions(false);
    }
    // Debounce search
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => searchPlaces(text), 500);
  };

  const selectSuggestion = (suggestion: Suggestion) => {
    setDestination(suggestion.name + (suggestion.address ? ', ' + suggestion.address : ''));
    setDestinationCoords({ latitude: suggestion.latitude, longitude: suggestion.longitude });
    setShowSuggestions(false);
    setSuggestions([]);
    Keyboard.dismiss();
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
        const parts = [
          addr.name,
          addr.street,
          addr.district || addr.subregion,
          addr.city,
          addr.region,
        ].filter(Boolean);
        const addressStr = parts.join(', ');
        setDestination(addressStr || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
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

  // Validate corporate policy when business ride is enabled
  useEffect(() => {
    if (isBusinessRide && corporateAccount && selectedVehicle) {
      validateCorporatePolicy();
    } else {
      setPolicyWarnings([]);
      setPolicyViolations([]);
    }
  }, [isBusinessRide, corporateAccount, selectedVehicle, estimatedFare]);

  const validateCorporatePolicy = async () => {
    if (!corporateAccount) return;

    setCorporateLoading(true);
    try {
      const response = await api.validateCorporateRide({
        userId: 1, // Would come from auth context
        vehicleType: selectedVehicle,
        estimatedFare: fareMin,
        purpose: corporatePurpose,
        projectCode: corporateProjectCode,
      });

      setPolicyWarnings(response.data.warnings || []);
      setPolicyViolations(response.data.violations || []);
    } catch (error) {
      console.log('Failed to validate corporate policy:', error);
    } finally {
      setCorporateLoading(false);
    }
  };

  // Search for available pools when pool ride is enabled
  useEffect(() => {
    if (isPoolRide && destination) {
      searchPools();
    } else {
      setAvailablePools([]);
      setPoolSavings(null);
      setSelectedPool(null);
    }
  }, [isPoolRide, destination, selectedVehicle]);

  const searchPools = async () => {
    setPoolSearching(true);
    try {
      const pickupLat = pickupCoords?.latitude || pickup?.lat || location?.latitude || 28.6139;
      const pickupLng = pickupCoords?.longitude || pickup?.lng || location?.longitude || 77.209;

      const response = await api.searchPools({
        userId: 1, // Would come from auth context
        pickupLatitude: pickupLat,
        pickupLongitude: pickupLng,
        pickupAddress: pickup?.address || 'Current Location',
        dropLatitude: 28.6304,
        dropLongitude: 77.2177,
        dropAddress: destination,
        vehicleType: selectedVehicle,
      });

      setAvailablePools(response.data.availablePools || []);
      setPoolSavings({
        min: response.data.estimatedSavingsMin || 0,
        max: response.data.estimatedSavingsMax || 0,
      });
    } catch (error) {
      console.log('Failed to search pools:', error);
    } finally {
      setPoolSearching(false);
    }
  };

  // Multi-stop functions
  const addStop = () => {
    if (stops.length >= MAX_STOPS) {
      Alert.alert('Maximum Stops', `You can add up to ${MAX_STOPS} stops per ride.`);
      return;
    }
    if (!newStopAddress.trim()) {
      Alert.alert('Enter Address', 'Please enter a stop address.');
      return;
    }

    const newStop: Stop = {
      id: Date.now().toString(),
      address: newStopAddress,
      latitude: 28.62 + Math.random() * 0.02, // Mock - would come from place search
      longitude: 77.21 + Math.random() * 0.02,
      waitTimeMinutes: newStopWaitTime,
    };

    setStops([...stops, newStop]);
    setNewStopAddress('');
    setNewStopWaitTime(5);
    setShowAddStop(false);
  };

  const removeStop = (stopId: string) => {
    setStops(stops.filter(s => s.id !== stopId));
  };

  const moveStop = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= stops.length) return;

    const newStops = [...stops];
    [newStops[index], newStops[newIndex]] = [newStops[newIndex], newStops[index]];
    setStops(newStops);
  };

  const calculateStopCharges = () => {
    const stopFee = stops.length * STOP_CHARGE;
    const waitCharge = stops.reduce((total, stop) => {
      const chargeableMinutes = Math.max(0, stop.waitTimeMinutes - FREE_WAIT_MINUTES);
      return total + (chargeableMinutes * WAIT_CHARGE_PER_MIN);
    }, 0);
    return stopFee + waitCharge;
  };

  const handleBookRide = async () => {
    if (!destination) {
      Alert.alert('Enter Destination', 'Please enter your drop location to continue');
      return;
    }

    // Validate book-for-other fields
    if (bookForOther) {
      if (!riderName.trim()) {
        Alert.alert('Rider Name Required', 'Please enter the name of the person this ride is for.');
        return;
      }
      if (!riderPhone.trim() || riderPhone.trim().length < 10) {
        Alert.alert('Valid Phone Required', 'Please enter a valid phone number for the rider.');
        return;
      }
    }

    // Business ride validations
    if (isBusinessRide) {
      if (policyViolations.length > 0) {
        Alert.alert('Policy Violation', 'This ride violates your company policy. Please check the requirements.');
        return;
      }
      if (!corporatePurpose.trim()) {
        Alert.alert('Purpose Required', 'Please enter the purpose of your business trip.');
        return;
      }
    }

    // Validate location before booking
    const locationValid = await validateLocationForAction();
    if (!locationValid) {
      return; // Alert is shown by the context
    }

    // Check for mocked location
    if (isMocked) {
      showSpoofingAlert('GPS spoofing detected. Please disable any mock location apps to continue.');
      return;
    }

    setLoading(true);
    try {
      const pickupLat = pickupCoords?.latitude || pickup?.lat || location?.latitude || 28.6139;
      const pickupLng = pickupCoords?.longitude || pickup?.lng || location?.longitude || 77.209;

      if (isPoolRide) {
        // Handle pool ride booking
        let response;

        if (selectedPool) {
          // Join existing pool
          response = await api.joinPool(selectedPool.id, {
            userId: 1, // Would come from auth context
            pickupLatitude: pickupLat,
            pickupLongitude: pickupLng,
            pickupAddress: pickupText || pickup?.address || 'Current Location',
            dropLatitude: destinationCoords?.latitude || 28.6304,
            dropLongitude: destinationCoords?.longitude || 77.2177,
            dropAddress: destination,
          });
        } else {
          // Create new pool ride
          response = await api.createPoolRide({
            userId: 1, // Would come from auth context
            vehicleType: selectedVehicle,
            pickupLatitude: pickupLat,
            pickupLongitude: pickupLng,
            pickupAddress: pickupText || pickup?.address || 'Current Location',
            dropLatitude: destinationCoords?.latitude || 28.6304,
            dropLongitude: destinationCoords?.longitude || 77.2177,
            dropAddress: destination,
          });
        }

        navigation.navigate('PoolRide', {
          poolId: response.data.id,
          rideId: response.data.currentUserRideId,
        });
      } else if (stops.length > 0) {
        // Multi-stop ride booking
        const response = await api.createMultiStopRide({
          userId: 1, // Would come from auth context
          vehicleType: selectedVehicle,
          pickupLatitude: pickupLat,
          pickupLongitude: pickupLng,
          pickupAddress: pickupText || pickup?.address || 'Current Location',
          dropLatitude: 28.6304,
          dropLongitude: 77.2177,
          dropAddress: destination,
          stops: stops.map(stop => ({
            latitude: stop.latitude,
            longitude: stop.longitude,
            address: stop.address,
            estimatedWaitMinutes: stop.waitTimeMinutes,
          })),
        });

        navigation.navigate('RideTracking', { rideId: response.data.id });
      } else {
        // Regular ride booking (with optional corporate info)
        const rideData: any = {
          pickupLat,
          pickupLng,
          pickupAddress: pickupText || pickup?.address || 'Current Location',
          dropLat: destinationCoords?.latitude || 28.6304,
          dropLng: destinationCoords?.longitude || 77.2177,
          dropAddress: destination,
          vehicleType: selectedVehicle,
        };

        // Add corporate ride info if business ride
        if (isBusinessRide && corporateAccount) {
          rideData.isCorporateRide = true;
          rideData.corporatePurpose = corporatePurpose;
          rideData.corporateProjectCode = corporateProjectCode;
        }

        const response = await api.createRide(rideData);

        navigation.navigate('RideTracking', { rideId: response.data.id });
      }
    } catch (error: any) {
      if (error instanceof GpsSpoofingError) {
        showSpoofingAlert(error.message);
      } else if (__DEV__) {
        // In dev mode, simulate a successful booking when backend is unavailable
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
          fare: fareMin,
          distance: estimatedDistance,
          status: 'BOOKED',
          paymentMethod: selectedPaymentMethod.method,
          createdAt: new Date().toISOString(),
          isPool: isPoolRide,
          isBusinessRide,
          ...(bookForOther && riderName ? { riderName, riderPhone } : {}),
        });
        Alert.alert(
          'Ride Booked!',
          `Your ${selectedVehicleData?.name || 'ride'} is being confirmed.\nEstimated Fare: ₹${fareMin.toLocaleString('en-IN')}\nDistance: ~${estimatedDistance >= 1000 ? (estimatedDistance / 1000).toFixed(1) + 'K' : estimatedDistance} km\n\nSearching for nearby drivers...`,
          [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]
        );
      } else {
        Alert.alert(
          'Booking Failed',
          error.response?.data?.message || 'Unable to book ride. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Calculate distance using coordinates (Haversine formula) - returns km
  const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Estimate road distance: straight-line * 1.3 factor for road routing
  const estimateDistance = (): number => {
    if (destinationCoords) {
      const pickupLat = pickupCoords?.latitude || pickup?.lat || location?.latitude || 28.6139;
      const pickupLng = pickupCoords?.longitude || pickup?.lng || location?.longitude || 77.209;
      const straightLine = haversineDistance(pickupLat, pickupLng, destinationCoords.latitude, destinationCoords.longitude);
      // Road distance is typically 1.3x straight-line distance
      return Math.max(1, Math.round(straightLine * 1.3));
    }
    // Fallback to text-based estimation if no coordinates
    if (!destination || destination.trim().length === 0) return 5;
    return 10; // Default for text-only entry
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
  const stopCharges = calculateStopCharges();
  const fareMin = Math.round(baseFare * (selectedVehicleData?.multiplier || 1) + stopCharges);
  // fareMax available for range display if needed
  const _fareMax = Math.round(fareMin * 1.3);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Location Card */}
      <View style={styles.locationCard}>
        <View style={styles.locationHeader}>
          <Text style={styles.locationHeaderText}>Trip Details</Text>
          {networkType !== 'UNKNOWN' && (
            <View style={styles.networkBadge}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name={networkType === 'WIFI' ? 'wifi' : 'cellular'} size={12} color="#6b7280" />
                <Text style={styles.networkText}>{networkType}</Text>
              </View>
            </View>
          )}
        </View>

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
                          <View style={styles.suggestionIcon}>
                            <Ionicons name="location" size={14} color="#2563eb" />
                          </View>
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
                        <View style={styles.suggestionIcon}>
                          <Ionicons name="map" size={14} color="#2563eb" />
                        </View>
                        <View style={styles.suggestionText}>
                          <Text style={styles.suggestionName}>Pick on map</Text>
                          <Text style={styles.suggestionAddress}>Tap the map to set pickup</Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                  )}
                  {/* Pickup Map Picker */}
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
                          <Marker
                            coordinate={pickupCoords}
                            pinColor="green"
                            title="Pickup"
                            description={pickupText}
                            draggable
                            onDragEnd={(e) => handlePickupMapPress(e as MapPressEvent)}
                          />
                        )}
                      </MapView>
                      {pickupCoords && (
                        <TouchableOpacity
                          style={styles.confirmDestButton}
                          onPress={() => { setShowPickupMapPicker(false); setEditingPickup(false); }}
                        >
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
                      style={[
                        styles.suggestionItem,
                        index < suggestions.length - 1 && styles.suggestionBorder,
                      ]}
                      onPress={() => selectSuggestion(suggestion)}
                    >
                      <View style={styles.suggestionIcon}>
                        <Ionicons name="location" size={14} color="#2563eb" />
                      </View>
                      <View style={styles.suggestionText}>
                        <Text style={styles.suggestionName} numberOfLines={1}>{suggestion.name}</Text>
                        <Text style={styles.suggestionAddress} numberOfLines={1}>{suggestion.address}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                  {destination.trim().length >= 2 && (
                    <TouchableOpacity
                      style={styles.suggestionItem}
                      onPress={() => {
                        setShowSuggestions(false);
                        setShowMapPicker(true);
                      }}
                    >
                      <View style={styles.suggestionIcon}>
                        <Ionicons name="map" size={14} color="#2563eb" />
                      </View>
                      <View style={styles.suggestionText}>
                        <Text style={styles.suggestionName}>Pick on map</Text>
                        <Text style={styles.suggestionAddress}>Select destination on the map</Text>
                      </View>
                    </TouchableOpacity>
                  )}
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
                latitude: destinationCoords?.latitude || pickup?.lat || location?.latitude || 28.6139,
                longitude: destinationCoords?.longitude || pickup?.lng || location?.longitude || 77.209,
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
                  latitude: pickupCoords?.latitude || pickup?.lat || location?.latitude || 28.6139,
                  longitude: pickupCoords?.longitude || pickup?.lng || location?.longitude || 77.209,
                }}
                pinColor="green"
                title="Pickup"
                description={pickupText || pickup?.address || 'Current Location'}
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

        {/* Multi-stop Section */}
        {stops.length > 0 && (
          <View style={styles.stopsContainer}>
            <View style={styles.stopsDivider} />
            {stops.map((stop, index) => (
              <View key={stop.id} style={styles.stopItem}>
                <View style={styles.stopIconContainer}>
                  <View style={styles.stopDot} />
                  {index < stops.length - 1 && <View style={styles.stopLine} />}
                </View>
                <View style={styles.stopContent}>
                  <View style={styles.stopHeader}>
                    <Text style={styles.stopLabel}>STOP {index + 1}</Text>
                    <View style={styles.stopActions}>
                      {index > 0 && (
                        <TouchableOpacity onPress={() => moveStop(index, 'up')} style={styles.stopActionBtn}>
                          <Text style={styles.stopActionText}>Up</Text>
                        </TouchableOpacity>
                      )}
                      {index < stops.length - 1 && (
                        <TouchableOpacity onPress={() => moveStop(index, 'down')} style={styles.stopActionBtn}>
                          <Text style={styles.stopActionText}>Down</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity onPress={() => removeStop(stop.id)} style={styles.stopRemoveBtn}>
                        <Text style={styles.stopRemoveText}>X</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <Text style={styles.stopAddress} numberOfLines={1}>{stop.address}</Text>
                  <Text style={styles.stopWaitTime}>Wait: {stop.waitTimeMinutes} min</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Add Stop Button */}
        {!isPoolRide && stops.length < MAX_STOPS && (
          <TouchableOpacity
            style={styles.addStopButton}
            onPress={() => setShowAddStop(true)}
          >
            <Text style={styles.addStopIcon}>+</Text>
            <Text style={styles.addStopText}>Add a stop</Text>
          </TouchableOpacity>
        )}

        {/* Add Stop Form */}
        {showAddStop && (
          <View style={styles.addStopForm}>
            <TextInput
              style={styles.addStopInput}
              placeholder="Enter stop address"
              placeholderTextColor="#9ca3af"
              value={newStopAddress}
              onChangeText={setNewStopAddress}
            />
            <View style={styles.waitTimeSelector}>
              <Text style={styles.waitTimeLabel}>Wait time:</Text>
              {[3, 5, 10, 15].map((mins) => (
                <TouchableOpacity
                  key={mins}
                  style={[
                    styles.waitTimeOption,
                    newStopWaitTime === mins && styles.waitTimeOptionSelected,
                  ]}
                  onPress={() => setNewStopWaitTime(mins)}
                >
                  <Text
                    style={[
                      styles.waitTimeOptionText,
                      newStopWaitTime === mins && styles.waitTimeOptionTextSelected,
                    ]}
                  >
                    {mins}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.addStopFormButtons}>
              <TouchableOpacity
                style={styles.addStopCancelBtn}
                onPress={() => {
                  setShowAddStop(false);
                  setNewStopAddress('');
                }}
              >
                <Text style={styles.addStopCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addStopConfirmBtn} onPress={addStop}>
                <Text style={styles.addStopConfirmText}>Add Stop</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* Vehicle Selection - moved up for simplicity */}
      <Text style={styles.sectionTitle}>Choose your ride</Text>

      <Animated.View style={[styles.vehicleList, { transform: [{ scale: scaleAnim }] }]}>
        {vehicleTypes.map((vehicle) => {
          const isSelected = selectedVehicle === vehicle.id;
          return (
            <TouchableOpacity
              key={vehicle.id}
              style={[styles.vehicleCard, isSelected && styles.vehicleCardSelected]}
              onPress={() => setSelectedVehicle(vehicle.id)}
              activeOpacity={0.7}
            >
              <View style={[styles.vehicleIconWrapper, isSelected && { backgroundColor: '#dbeafe' }]}>
                <Ionicons name={vehicle.iconName as any} size={24} color={isSelected ? '#2563eb' : '#6b7280'} />
              </View>
              <View style={styles.vehicleInfo}>
                <View style={styles.vehicleNameRow}>
                  <Text style={[styles.vehicleName, isSelected && styles.vehicleNameSelected]}>{vehicle.name}</Text>
                  <Text style={styles.vehicleSeats}>{vehicle.seats}</Text>
                </View>
                <Text style={styles.vehicleDescription}>{vehicle.description}</Text>
              </View>
              <View style={styles.vehiclePriceWrapper}>
                <Text style={[styles.vehiclePrice, isSelected && styles.vehiclePriceSelected]}>
                  {'\u20B9'}{Math.round(baseFare * vehicle.multiplier)}
                </Text>
                {isSelected && (
                  <View style={styles.selectedIndicator}>
                    <Ionicons name="checkmark" size={12} color="#fff" />
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </Animated.View>

      {/* Price Lock + Distance/Time */}
      {destination ? (
        <PriceLockBadge fare={fareMin} />
      ) : null}

      <View style={styles.tripInfoRow}>
        <View style={styles.tripInfoItem}>
          <Ionicons name="navigate-outline" size={14} color="#6b7280" />
          <Text style={styles.fareSubtext}>~{estimatedDistance} km</Text>
        </View>
        <View style={styles.tripInfoItem}>
          <Ionicons name="time-outline" size={14} color="#6b7280" />
          <Text style={styles.fareSubtext}>
            ~{estimatedDistance <= 50
              ? `${Math.round(estimatedDistance * 2.5)} min`
              : `${Math.round(estimatedDistance / 60)} hr`}
          </Text>
        </View>
      </View>

      {/* Fare Breakdown (collapsible) */}
      <FareBreakdown
        distance={estimatedDistance}
        perKmRate={perKmRate}
        baseFare={baseFare}
        vehicleMultiplier={selectedVehicleData?.multiplier || 1}
        vehicleName={selectedVehicleData?.name || 'Sedan'}
        totalFare={fareMin}
        isLocked={!!destination}
      />

      {/* Insurance Badge */}
      <InsuranceBadge />

      {/* Book Button */}
      <TouchableOpacity
        style={[styles.bookButton, (loading || locationLoading) && styles.bookButtonDisabled]}
        onPress={handleBookRide}
        disabled={loading || locationLoading}
        activeOpacity={0.8}
      >
        {loading ? (
          <View style={styles.bookButtonContent}>
            <ActivityIndicator color="#fff" size="small" />
            <Text style={styles.bookButtonText}>Finding drivers...</Text>
          </View>
        ) : (
          <View style={styles.bookButtonContent}>
            <Text style={styles.bookButtonText}>Book {selectedVehicleData?.name}</Text>
            <Text style={styles.bookButtonSubtext}>
              {'\u20B9'}{fareMin} {destination ? '(locked)' : 'onwards'}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Payment Method (simplified) */}
      <TouchableOpacity
        style={styles.paymentMethod}
        onPress={() => {
          Alert.alert('Payment Method', 'Choose your payment method', [
            { text: 'Cash', onPress: () => setSelectedPaymentMethod({ method: 'CASH' }) },
            { text: 'UPI', onPress: () => setSelectedPaymentMethod({ method: 'UPI' }) },
            { text: 'Wallet', onPress: () => setSelectedPaymentMethod({ method: 'WALLET' }) },
            { text: 'Cancel', style: 'cancel' },
          ]);
        }}
      >
        <View style={styles.paymentMethodContent}>
          <View style={styles.paymentIconWrapper}>
            <Ionicons
              name={selectedPaymentMethod?.method === 'WALLET' ? 'wallet' :
                    selectedPaymentMethod?.method === 'UPI' ? 'phone-portrait' :
                    selectedPaymentMethod?.method === 'CARD' ? 'card' : 'cash'}
              size={20} color="#2563eb"
            />
          </View>
          <View style={styles.paymentMethodInfo}>
            <Text style={styles.paymentText}>
              {selectedPaymentMethod?.method === 'WALLET' ? 'Enjoy Wallet' :
               selectedPaymentMethod?.method === 'UPI' ? 'UPI Payment' :
               selectedPaymentMethod?.method === 'CARD' ? 'Card' : 'Cash Payment'}
            </Text>
          </View>
        </View>
        <Text style={styles.paymentChange}>Change</Text>
      </TouchableOpacity>

      {/* More Options Toggle */}
      <TouchableOpacity
        style={styles.moreOptionsToggle}
        onPress={() => setShowMoreOptions(!showMoreOptions)}
      >
        <Text style={styles.moreOptionsText}>
          {showMoreOptions ? 'Hide options' : 'More options'}
        </Text>
        <Ionicons name={showMoreOptions ? 'chevron-up' : 'chevron-down'} size={18} color="#2563eb" />
      </TouchableOpacity>

      {/* Hidden Advanced Options */}
      {showMoreOptions && (
        <View>

      {/* Stop Charges Info */}
      {stops.length > 0 && (
        <View style={styles.stopChargesCard}>
          <View style={styles.stopChargesRow}>
            <Text style={styles.stopChargesLabel}>Stop charges ({stops.length} stops)</Text>
            <Text style={styles.stopChargesValue}>+Rs.{stops.length * STOP_CHARGE}</Text>
          </View>
          {stops.some(s => s.waitTimeMinutes > FREE_WAIT_MINUTES) && (
            <View style={styles.stopChargesRow}>
              <Text style={styles.stopChargesLabel}>Wait time charges</Text>
              <Text style={styles.stopChargesValue}>
                +Rs.{stops.reduce((total, stop) => {
                  const chargeableMinutes = Math.max(0, stop.waitTimeMinutes - FREE_WAIT_MINUTES);
                  return total + (chargeableMinutes * WAIT_CHARGE_PER_MIN);
                }, 0)}
              </Text>
            </View>
          )}
          <Text style={styles.stopChargesNote}>First {FREE_WAIT_MINUTES} mins free at each stop</Text>
        </View>
      )}

      {/* Business Ride Toggle - Only show if user is corporate employee */}
      {corporateAccount && (
        <View style={styles.businessRideCard}>
          <View style={styles.businessRideToggle}>
            <View style={styles.businessRideIcon}>
              <Ionicons name="briefcase" size={20} color="#4f46e5" />
            </View>
            <View style={styles.businessRideInfo}>
              <Text style={styles.businessRideTitle}>Business Ride</Text>
              <Text style={styles.businessRideSubtitle}>
                {isBusinessRide
                  ? `Billed to ${corporateAccount.companyName || 'Company'}`
                  : 'Bill to your company account'}
              </Text>
            </View>
            <Switch
              value={isBusinessRide}
              onValueChange={(value) => {
                setIsBusinessRide(value);
                if (!value) {
                  setCorporatePurpose('');
                  setCorporateProjectCode('');
                }
              }}
              trackColor={{ false: '#e5e7eb', true: '#c7d2fe' }}
              thumbColor={isBusinessRide ? '#4f46e5' : '#f4f4f5'}
            />
          </View>

          {isBusinessRide && (
            <View style={styles.businessRideDetails}>
              <View style={styles.businessRideLimits}>
                <View style={styles.limitItem}>
                  <Text style={styles.limitLabel}>Available Limit</Text>
                  <Text style={styles.limitValue}>
                    Rs.{corporateAccount.availableLimit?.toFixed(0) || '0'}
                  </Text>
                </View>
                <View style={styles.limitDivider} />
                <View style={styles.limitItem}>
                  <Text style={styles.limitLabel}>Used This Month</Text>
                  <Text style={styles.limitValue}>
                    Rs.{corporateAccount.usedRideLimit?.toFixed(0) || '0'}
                  </Text>
                </View>
              </View>

              <View style={styles.businessInputs}>
                <View style={styles.businessInputWrapper}>
                  <Text style={styles.businessInputLabel}>PURPOSE / TRIP REASON *</Text>
                  <TextInput
                    style={styles.businessInput}
                    placeholder="e.g., Client meeting, Site visit"
                    placeholderTextColor="#9ca3af"
                    value={corporatePurpose}
                    onChangeText={setCorporatePurpose}
                  />
                </View>

                <View style={styles.businessInputWrapper}>
                  <Text style={styles.businessInputLabel}>PROJECT CODE (Optional)</Text>
                  <TextInput
                    style={styles.businessInput}
                    placeholder="e.g., PROJ-001"
                    placeholderTextColor="#9ca3af"
                    value={corporateProjectCode}
                    onChangeText={setCorporateProjectCode}
                  />
                </View>
              </View>

              {/* Policy Warnings */}
              {policyWarnings.length > 0 && (
                <View style={styles.policyWarnings}>
                  {policyWarnings.map((warning, index) => (
                    <View key={index} style={styles.policyWarningItem}>
                      <Ionicons name="warning" size={14} color="#f59e0b" style={{ marginRight: 8 }} />
                      <Text style={styles.policyWarningText}>{warning}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Policy Violations */}
              {policyViolations.length > 0 && (
                <View style={styles.policyViolations}>
                  {policyViolations.map((violation, index) => (
                    <View key={index} style={styles.policyViolationItem}>
                      <Ionicons name="close-circle" size={14} color="#ef4444" style={{ marginRight: 8 }} />
                      <Text style={styles.policyViolationText}>{violation}</Text>
                    </View>
                  ))}
                </View>
              )}

              {corporateLoading && (
                <View style={styles.policyLoading}>
                  <ActivityIndicator size="small" color="#4f46e5" />
                  <Text style={styles.policyLoadingText}>Checking policy...</Text>
                </View>
              )}
            </View>
          )}
        </View>
      )}

      {/* Pool Ride Toggle */}
      <View style={styles.poolToggleCard}>
        <View style={styles.poolToggleContent}>
          <View style={styles.poolToggleIcon}>
            <Ionicons name="people" size={20} color="#2563eb" />
          </View>
          <View style={styles.poolToggleInfo}>
            <Text style={styles.poolToggleTitle}>Share ride & save</Text>
            <Text style={styles.poolToggleSubtitle}>
              {isPoolRide
                ? poolSavings
                  ? `Save up to ${Math.round(poolSavings.max)}% on your fare`
                  : 'Finding co-passengers...'
                : 'Share with others going your way'}
            </Text>
          </View>
          <Switch
            value={isPoolRide}
            onValueChange={setIsPoolRide}
            trackColor={{ false: '#e5e7eb', true: '#bfdbfe' }}
            thumbColor={isPoolRide ? '#2563eb' : '#f4f4f5'}
          />
        </View>

        {isPoolRide && (
          <View style={styles.poolSavingsInfo}>
            <View style={styles.poolSavingsBadge}>
              <Text style={styles.poolSavingsText}>30-40% OFF</Text>
            </View>
            <Text style={styles.poolSavingsDesc}>
              Fare reduces as more riders join
            </Text>
          </View>
        )}
      </View>

      {/* Available Pools */}
      {isPoolRide && availablePools.length > 0 && (
        <View style={styles.availablePoolsSection}>
          <Text style={styles.sectionTitle}>Available rides nearby</Text>
          {availablePools.map((pool) => (
            <TouchableOpacity
              key={pool.id}
              style={[
                styles.poolCard,
                selectedPool?.id === pool.id && styles.poolCardSelected,
              ]}
              onPress={() => setSelectedPool(selectedPool?.id === pool.id ? null : pool)}
            >
              <View style={styles.poolCardHeader}>
                <View style={styles.poolPassengerInfo}>
                  <Text style={styles.poolPassengerCount}>
                    {pool.currentPassengers}/{pool.maxPassengers} riders
                  </Text>
                  <View style={styles.poolPassengerAvatars}>
                    {pool.passengers?.slice(0, 3).map((p: any, idx: number) => (
                      <View key={idx} style={styles.passengerAvatar}>
                        <Text style={styles.passengerAvatarText}>
                          {p.maskedName?.charAt(0) || '?'}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
                <View style={styles.poolSavingTag}>
                  <Text style={styles.poolSavingTagText}>
                    Save {Math.round(pool.currentUserDiscountPercentage || 35)}%
                  </Text>
                </View>
              </View>
              <View style={styles.poolCardBody}>
                <Text style={styles.poolFare}>
                  {'\u20B9'}{Math.round(pool.currentUserFare || fareMin * 0.65)}
                </Text>
                <Text style={styles.poolOriginalFare}>
                  {'\u20B9'}{Math.round(fareMin)}
                </Text>
              </View>
              {selectedPool?.id === pool.id && (
                <View style={styles.poolSelectedBadge}>
                  <Text style={styles.poolSelectedText}>Selected - Tap to join</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {isPoolRide && poolSearching && (
        <View style={styles.poolSearching}>
          <ActivityIndicator size="small" color="#2563eb" />
          <Text style={styles.poolSearchingText}>Finding rides going your way...</Text>
        </View>
      )}

      {isPoolRide && !poolSearching && availablePools.length === 0 && destination && (
        <View style={styles.noPoolsCard}>
          <Ionicons name="car" size={32} color="#6b7280" style={{ marginBottom: 8 }} />
          <Text style={styles.noPoolsTitle}>No shared rides yet</Text>
          <Text style={styles.noPoolsSubtitle}>
            Start a pool ride and save 30% instantly. More savings as riders join!
          </Text>
        </View>
      )}

      {/* Book for Someone Else */}
      <View style={styles.bookForOtherCard}>
        <View style={styles.bookForOtherToggle}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center', marginRight: 10 }}>
              <Ionicons name="person-add" size={20} color="#2563eb" />
            </View>
            <View>
              <Text style={styles.bookForOtherTitle}>Book for someone else</Text>
              <Text style={styles.bookForOtherSubtitle}>
                {bookForOther ? 'Ride details will be shared with them' : 'Send a ride to a friend or family'}
              </Text>
            </View>
          </View>
          <Switch
            value={bookForOther}
            onValueChange={setBookForOther}
            trackColor={{ false: '#e5e7eb', true: '#bfdbfe' }}
            thumbColor={bookForOther ? '#2563eb' : '#f4f4f5'}
          />
        </View>
        {bookForOther && (
          <View style={styles.bookForOtherFields}>
            <View style={styles.bookForOtherInputWrapper}>
              <Text style={styles.bookForOtherLabel}>RIDER NAME</Text>
              <TextInput
                style={styles.bookForOtherInput}
                placeholder="Enter rider's name"
                placeholderTextColor="#9ca3af"
                value={riderName}
                onChangeText={setRiderName}
              />
            </View>
            <View style={styles.bookForOtherInputWrapper}>
              <Text style={styles.bookForOtherLabel}>RIDER PHONE</Text>
              <TextInput
                style={styles.bookForOtherInput}
                placeholder="Enter rider's phone number"
                placeholderTextColor="#9ca3af"
                value={riderPhone}
                onChangeText={setRiderPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>
        )}
      </View>

      </View>
      )}

      {/* Safety Note */}
      <View style={styles.safetyNote}>
        <Ionicons name="shield-checkmark" size={20} color="#166534" style={{ marginRight: 12 }} />
        <Text style={styles.safetyText}>
          Your ride is protected with real-time tracking and emergency assistance
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 16,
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
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  locationHeaderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  networkBadge: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  networkText: {
    fontSize: 12,
    color: '#6b7280',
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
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
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  fareLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  fareSubtext: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  fareValueWrapper: {
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  fareValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#16a34a',
  },
  fareDetails: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  fareDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fareDetailIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  fareDetailText: {
    fontSize: 14,
    color: '#6b7280',
  },
  fareDetailDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 20,
  },
  locationWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },
  locationWarningText: {
    fontSize: 14,
    color: '#2563eb',
  },
  bookButton: {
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
  bookButtonDisabled: {
    backgroundColor: '#93c5fd',
    shadowOpacity: 0,
  },
  bookButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  bookButtonSubtext: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  paymentMethodContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentMethodInfo: {
    flex: 1,
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    textAlign: 'center',
    lineHeight: 40,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2563eb',
    marginRight: 12,
    overflow: 'hidden',
  },
  paymentText: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  paymentSubtext: {
    fontSize: 12,
    color: '#16a34a',
    marginTop: 2,
  },
  paymentChange: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '600',
  },
  tripInfoRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 12,
  },
  tripInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  moreOptionsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
    gap: 6,
  },
  moreOptionsText: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '600',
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
  paymentIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  safetyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    padding: 16,
    borderRadius: 12,
    marginBottom: 32,
  },
  safetyText: {
    flex: 1,
    fontSize: 13,
    color: '#166534',
    lineHeight: 18,
  },
  // Pool ride styles
  poolToggleCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  poolToggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  poolToggleIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  poolIcon: {
    fontSize: 20,
  },
  poolToggleInfo: {
    flex: 1,
  },
  poolToggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  poolToggleSubtitle: {
    fontSize: 13,
    color: '#6b7280',
  },
  poolSavingsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  poolSavingsBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  poolSavingsText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16a34a',
  },
  poolSavingsDesc: {
    fontSize: 12,
    color: '#6b7280',
  },
  availablePoolsSection: {
    marginBottom: 16,
  },
  poolCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  poolCardSelected: {
    borderColor: '#22c55e',
    backgroundColor: '#f0fdf4',
  },
  poolCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  poolPassengerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  poolPassengerCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginRight: 10,
  },
  poolPassengerAvatars: {
    flexDirection: 'row',
  },
  passengerAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -8,
    borderWidth: 2,
    borderColor: '#fff',
  },
  passengerAvatarText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  poolSavingTag: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  poolSavingTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16a34a',
  },
  poolCardBody: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  poolFare: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#16a34a',
    marginRight: 8,
  },
  poolOriginalFare: {
    fontSize: 14,
    color: '#9ca3af',
    textDecorationLine: 'line-through',
  },
  poolSelectedBadge: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#dcfce7',
    alignItems: 'center',
  },
  poolSelectedText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#16a34a',
  },
  poolSearching: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    gap: 10,
  },
  poolSearchingText: {
    fontSize: 14,
    color: '#2563eb',
  },
  noPoolsCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
  },
  noPoolsIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  noPoolsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  noPoolsSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 18,
  },
  bookButtonPool: {
    backgroundColor: '#16a34a',
    shadowColor: '#16a34a',
  },
  bookButtonSavings: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  // Multi-stop styles
  stopsContainer: {
    marginTop: 12,
  },
  stopsDivider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginBottom: 12,
  },
  stopItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  stopIconContainer: {
    width: 24,
    alignItems: 'center',
  },
  stopDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#f59e0b',
    borderWidth: 2,
    borderColor: '#fbbf24',
  },
  stopLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 4,
  },
  stopContent: {
    flex: 1,
    marginLeft: 12,
  },
  stopHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  stopLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#f59e0b',
    letterSpacing: 1,
  },
  stopActions: {
    flexDirection: 'row',
    gap: 8,
  },
  stopActionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
  },
  stopActionText: {
    fontSize: 10,
    color: '#6b7280',
  },
  stopRemoveBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: '#fef2f2',
    borderRadius: 4,
  },
  stopRemoveText: {
    fontSize: 10,
    color: '#ef4444',
    fontWeight: '600',
  },
  stopAddress: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  stopWaitTime: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  addStopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    borderStyle: 'dashed',
  },
  addStopIcon: {
    fontSize: 20,
    color: '#2563eb',
    marginRight: 8,
    fontWeight: '600',
  },
  addStopText: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '500',
  },
  addStopForm: {
    marginTop: 12,
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
  },
  addStopInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    marginBottom: 12,
  },
  waitTimeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  waitTimeLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 12,
  },
  waitTimeOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 6,
    marginRight: 8,
  },
  waitTimeOptionSelected: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  waitTimeOptionText: {
    fontSize: 12,
    color: '#6b7280',
  },
  waitTimeOptionTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  addStopFormButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  addStopCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  addStopCancelText: {
    fontSize: 14,
    color: '#6b7280',
  },
  addStopConfirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#2563eb',
    borderRadius: 8,
  },
  addStopConfirmText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  stopChargesCard: {
    backgroundColor: '#fffbeb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  stopChargesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  stopChargesLabel: {
    fontSize: 14,
    color: '#92400e',
  },
  stopChargesValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400e',
  },
  stopChargesNote: {
    fontSize: 12,
    color: '#b45309',
    marginTop: 8,
  },
  // Business ride styles
  businessRideCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  businessRideToggle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  businessRideIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  businessIcon: {
    fontSize: 10,
    color: '#4f46e5',
  },
  businessRideInfo: {
    flex: 1,
  },
  businessRideTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  businessRideSubtitle: {
    fontSize: 13,
    color: '#6b7280',
  },
  businessRideDetails: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e7ff',
  },
  businessRideLimits: {
    flexDirection: 'row',
    backgroundColor: '#f5f3ff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  limitItem: {
    flex: 1,
    alignItems: 'center',
  },
  limitLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 4,
  },
  limitValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4f46e5',
  },
  limitDivider: {
    width: 1,
    backgroundColor: '#c7d2fe',
    marginHorizontal: 12,
  },
  businessInputs: {
    gap: 12,
  },
  businessInputWrapper: {
    marginBottom: 4,
  },
  businessInputLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6b7280',
    letterSpacing: 1,
    marginBottom: 6,
  },
  businessInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#111827',
  },
  policyWarnings: {
    marginTop: 12,
    backgroundColor: '#fffbeb',
    borderRadius: 10,
    padding: 12,
  },
  policyWarningItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  policyWarningIcon: {
    fontSize: 10,
    color: '#f59e0b',
    marginRight: 8,
  },
  policyWarningText: {
    flex: 1,
    fontSize: 13,
    color: '#92400e',
  },
  policyViolations: {
    marginTop: 12,
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    padding: 12,
  },
  policyViolationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  policyViolationIcon: {
    fontSize: 10,
    color: '#ef4444',
    marginRight: 8,
    fontWeight: '600',
  },
  policyViolationText: {
    flex: 1,
    fontSize: 13,
    color: '#991b1b',
  },
  policyLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    padding: 8,
    gap: 8,
  },
  policyLoadingText: {
    fontSize: 13,
    color: '#4f46e5',
  },
  // Book for someone else styles
  bookForOtherCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  bookForOtherToggle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookForOtherTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  bookForOtherSubtitle: {
    fontSize: 13,
    color: '#6b7280',
  },
  bookForOtherFields: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    gap: 12,
  },
  bookForOtherInputWrapper: {
    gap: 4,
  },
  bookForOtherLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9ca3af',
    letterSpacing: 1,
  },
  bookForOtherInput: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
    backgroundColor: '#f9fafb',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
});
