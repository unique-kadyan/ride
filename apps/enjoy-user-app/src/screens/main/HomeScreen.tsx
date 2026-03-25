import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, MapPressEvent } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../navigation/MainNavigator';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppLogo from '../../components/AppLogo';
import { useRideStore } from '../../store/rideStore';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'Home'>;

const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [destinationMarker, setDestinationMarker] = useState<{
    latitude: number;
    longitude: number;
    address: string;
  } | null>(null);
  const navigation = useNavigation<NavigationProp>();
  const { rides } = useRideStore();
  const rideCountRef = React.useRef(rides.length);

  // Clear destination marker when a new ride was booked
  useFocusEffect(
    useCallback(() => {
      if (rides.length > rideCountRef.current) {
        setDestinationMarker(null);
      }
      rideCountRef.current = rides.length;
    }, [rides.length])
  );

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
    })();
  }, []);

  const getPickup = () => ({
    lat: location?.coords.latitude || 28.6139,
    lng: location?.coords.longitude || 77.209,
    address: 'Current Location',
  });

  const handleMapPress = async (e: MapPressEvent) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setDestinationMarker({ latitude, longitude, address: 'Selected Location' });

    // Reverse geocode to get address
    try {
      const results = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (results && results.length > 0) {
        const addr = results[0];
        const parts = [addr.name, addr.street, addr.district || addr.subregion, addr.city].filter(Boolean);
        setDestinationMarker({ latitude, longitude, address: parts.join(', ') || 'Selected Location' });
      }
    } catch (error) {
      console.log('Reverse geocode failed:', error);
    }
  };

  const getDestination = () =>
    destinationMarker
      ? { lat: destinationMarker.latitude, lng: destinationMarker.longitude, address: destinationMarker.address }
      : undefined;

  const handleBookRide = () => {
    navigation.navigate('BookRide', { pickup: getPickup(), destination: getDestination() });
  };

  const handleScheduleRide = () => {
    navigation.navigate('ScheduleRide', { pickup: getPickup(), destination: getDestination() });
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: location?.coords.latitude || 28.6139,
          longitude: location?.coords.longitude || 77.209,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        region={
          location
            ? {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }
            : undefined
        }
        showsUserLocation
        showsMyLocationButton
        onPress={handleMapPress}
      >
        {location && (
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            title="You are here"
            pinColor="green"
          />
        )}
        {destinationMarker && (
          <Marker
            coordinate={{
              latitude: destinationMarker.latitude,
              longitude: destinationMarker.longitude,
            }}
            title="Destination"
            description={destinationMarker.address}
            pinColor="red"
            draggable
            onDragEnd={(e) => handleMapPress(e as MapPressEvent)}
          />
        )}
      </MapView>

      <SafeAreaView style={styles.topBar} edges={['top']}>
        <AppLogo size="small" showText={true} />
      </SafeAreaView>

      <SafeAreaView style={styles.bottomSheet}>
        <View style={styles.bottomContent}>
          <Text style={styles.greeting}>
            {destinationMarker ? 'Ride to' : 'Where to?'}
          </Text>

          {destinationMarker ? (
            <View style={styles.selectedDestContainer}>
              <View style={styles.selectedDestInfo}>
                <Ionicons name="location" size={18} color="#ef4444" style={{ marginRight: 10 }} />
                <Text style={styles.selectedDestText} numberOfLines={2}>
                  {destinationMarker.address}
                </Text>
                <TouchableOpacity
                  style={styles.closeDestButton}
                  onPress={() => setDestinationMarker(null)}
                >
                  <Ionicons name="close" size={18} color="#6b7280" />
                </TouchableOpacity>
              </View>
              <View style={styles.selectedDestActions}>
                <TouchableOpacity
                  style={styles.bookToHereButton}
                  onPress={() => {
                    navigation.navigate('BookRide', {
                      pickup: getPickup(),
                      destination: {
                        lat: destinationMarker!.latitude,
                        lng: destinationMarker!.longitude,
                        address: destinationMarker!.address,
                      },
                    });
                  }}
                >
                  <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginRight: 6 }} />
                  <Text style={styles.bookToHereText}>Continue to Book</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.clearDestButton}
                  onPress={() => setDestinationMarker(null)}
                >
                  <Ionicons name="close-circle-outline" size={20} color="#6b7280" />
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.searchBar}
              onPress={handleBookRide}
            >
              <Ionicons name="search" size={18} color="#2563eb" style={{ marginRight: 12 }} />
              <Text style={styles.searchText}>Tap map or enter destination</Text>
            </TouchableOpacity>
          )}

          {/* Ride Options */}
          <View style={styles.rideOptions}>
            <TouchableOpacity
              style={[styles.rideOption, styles.rideOptionPrimary]}
              onPress={handleBookRide}
            >
              <Ionicons name="car" size={24} color="#fff" />
              <View style={styles.rideOptionContent}>
                <Text style={styles.rideOptionTitlePrimary}>Ride Now</Text>
                <Text style={styles.rideOptionSubtitlePrimary}>Get a ride in minutes</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.rideOption, styles.rideOptionSecondary]}
              onPress={handleScheduleRide}
            >
              <Ionicons name="calendar" size={24} color="#2563eb" />
              <View style={styles.rideOptionContent}>
                <Text style={styles.rideOptionTitle}>Schedule</Text>
                <Text style={styles.rideOptionSubtitle}>Book in advance</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={handleBookRide}
            >
              <View style={styles.quickActionIconWrapper}>
                <Ionicons name="home" size={22} color="#2563eb" />
              </View>
              <Text style={styles.quickActionText}>Home</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={handleBookRide}
            >
              <View style={styles.quickActionIconWrapper}>
                <Ionicons name="briefcase" size={22} color="#2563eb" />
              </View>
              <Text style={styles.quickActionText}>Work</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('Outstation')}
            >
              <View style={styles.quickActionIconWrapper}>
                <Ionicons name="compass" size={22} color="#2563eb" />
              </View>
              <Text style={styles.quickActionText}>Outstation</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('Rentals', { pickup: getPickup() })}
            >
              <View style={styles.quickActionIconWrapper}>
                <Ionicons name="car-sport" size={22} color="#2563eb" />
              </View>
              <Text style={styles.quickActionText}>Rentals</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width,
    height: height * 0.6,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  bottomContent: {
    padding: 20,
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  searchDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2563eb',
    marginRight: 12,
  },
  searchText: {
    fontSize: 16,
    color: '#6b7280',
  },
  selectedDestContainer: {
    marginBottom: 20,
  },
  selectedDestInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 10,
  },
  selectedDestText: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
    marginLeft: 12,
    flex: 1,
  },
  selectedDestActions: {
    flexDirection: 'row',
    gap: 10,
  },
  closeDestButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  bookToHereButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookToHereText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  clearDestButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickAction: {
    alignItems: 'center',
  },
  quickActionIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  quickActionText: {
    fontSize: 12,
    color: '#374151',
  },
  rideOptions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  rideOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  rideOptionPrimary: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  rideOptionSecondary: {
    backgroundColor: '#fff',
    borderColor: '#e5e7eb',
  },
  rideOptionContent: {
    marginLeft: 10,
  },
  rideOptionIconPrimary: {
    fontSize: 24,
  },
  rideOptionIcon: {
    fontSize: 24,
  },
  rideOptionTitlePrimary: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  rideOptionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  rideOptionSubtitlePrimary: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  rideOptionSubtitle: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
  },
});
