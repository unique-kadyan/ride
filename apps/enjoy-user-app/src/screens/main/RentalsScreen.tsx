import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/MainNavigator';
import DateTimePicker from '@react-native-community/datetimepicker';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'Rentals'>;
type RentalsRouteProp = RouteProp<HomeStackParamList, 'Rentals'>;

type VehicleType = 'MINI' | 'SEDAN' | 'SUV';

interface RentalPackage {
  id: number;
  name: string;
  hours: number;
  kilometers: number;
  basePrice: number;
  extraHourRate: number;
  extraKmRate: number;
  vehicleType: VehicleType;
}

interface PackageGroup {
  hours: number;
  kilometers: number;
  packages: {
    [key in VehicleType]?: RentalPackage;
  };
}

const VEHICLE_TYPES: { type: VehicleType; label: string; icon: string }[] = [
  { type: 'MINI', label: 'Mini', icon: '🚗' },
  { type: 'SEDAN', label: 'Sedan', icon: '🚙' },
  { type: 'SUV', label: 'SUV', icon: '🚐' },
];

export default function RentalsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RentalsRouteProp>();
  const pickupLocation = route.params?.pickup;

  const [loading, setLoading] = useState(true);
  const [packages, setPackages] = useState<RentalPackage[]>([]);
  const [packageGroups, setPackageGroups] = useState<PackageGroup[]>([]);
  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleType>('SEDAN');
  const [selectedPackage, setSelectedPackage] = useState<RentalPackage | null>(null);
  const [startDate, setStartDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    fetchPackages();
  }, []);

  useEffect(() => {
    // Group packages by hours/km
    const groups: { [key: string]: PackageGroup } = {};
    packages.forEach((pkg) => {
      const key = `${pkg.hours}-${pkg.kilometers}`;
      if (!groups[key]) {
        groups[key] = {
          hours: pkg.hours,
          kilometers: pkg.kilometers,
          packages: {},
        };
      }
      groups[key].packages[pkg.vehicleType] = pkg;
    });
    setPackageGroups(Object.values(groups).sort((a, b) => a.hours - b.hours));
  }, [packages]);

  const fetchPackages = async () => {
    try {
      // In production, fetch from API
      // const response = await fetch('/api/rentals/packages');
      // const data = await response.json();

      // Mock data for now
      const mockPackages: RentalPackage[] = [
        { id: 1, name: '2 Hours / 20 KM - Mini', hours: 2, kilometers: 20, basePrice: 399, extraHourRate: 150, extraKmRate: 15, vehicleType: 'MINI' },
        { id: 2, name: '2 Hours / 20 KM - Sedan', hours: 2, kilometers: 20, basePrice: 599, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SEDAN' },
        { id: 3, name: '2 Hours / 20 KM - SUV', hours: 2, kilometers: 20, basePrice: 899, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SUV' },
        { id: 4, name: '4 Hours / 40 KM - Mini', hours: 4, kilometers: 40, basePrice: 699, extraHourRate: 150, extraKmRate: 15, vehicleType: 'MINI' },
        { id: 5, name: '4 Hours / 40 KM - Sedan', hours: 4, kilometers: 40, basePrice: 999, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SEDAN' },
        { id: 6, name: '4 Hours / 40 KM - SUV', hours: 4, kilometers: 40, basePrice: 1499, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SUV' },
        { id: 7, name: '8 Hours / 80 KM - Mini', hours: 8, kilometers: 80, basePrice: 1299, extraHourRate: 150, extraKmRate: 15, vehicleType: 'MINI' },
        { id: 8, name: '8 Hours / 80 KM - Sedan', hours: 8, kilometers: 80, basePrice: 1799, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SEDAN' },
        { id: 9, name: '8 Hours / 80 KM - SUV', hours: 8, kilometers: 80, basePrice: 2699, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SUV' },
        { id: 10, name: '12 Hours / 120 KM - Mini', hours: 12, kilometers: 120, basePrice: 1799, extraHourRate: 150, extraKmRate: 15, vehicleType: 'MINI' },
        { id: 11, name: '12 Hours / 120 KM - Sedan', hours: 12, kilometers: 120, basePrice: 2499, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SEDAN' },
        { id: 12, name: '12 Hours / 120 KM - SUV', hours: 12, kilometers: 120, basePrice: 3699, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SUV' },
      ];
      setPackages(mockPackages);
    } catch (error) {
      console.log('Failed to fetch packages:', error);
      Alert.alert('Error', 'Failed to load rental packages');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPackage = (group: PackageGroup) => {
    const pkg = group.packages[selectedVehicleType];
    if (pkg) {
      setSelectedPackage(pkg);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const newDate = new Date(startDate);
      newDate.setFullYear(selectedDate.getFullYear());
      newDate.setMonth(selectedDate.getMonth());
      newDate.setDate(selectedDate.getDate());
      setStartDate(newDate);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const newDate = new Date(startDate);
      newDate.setHours(selectedTime.getHours());
      newDate.setMinutes(selectedTime.getMinutes());
      setStartDate(newDate);
    }
  };

  const handleBookRental = async () => {
    if (!selectedPackage) {
      Alert.alert('Error', 'Please select a package');
      return;
    }

    if (!pickupLocation) {
      Alert.alert('Error', 'Pickup location is required');
      return;
    }

    setBooking(true);

    try {
      // In production, call API
      // const response = await fetch('/api/rentals/book', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     userId: currentUser.id,
      //     packageId: selectedPackage.id,
      //     vehicleType: selectedVehicleType,
      //     pickupLatitude: pickupLocation.lat,
      //     pickupLongitude: pickupLocation.lng,
      //     pickupAddress: pickupLocation.address,
      //     scheduledStartTime: startDate.toISOString(),
      //   }),
      // });

      // Mock success
      await new Promise((resolve) => setTimeout(resolve, 1500));

      Alert.alert(
        'Rental Booked!',
        `Your ${selectedPackage.hours} hour rental has been booked. A driver will be assigned shortly.`,
        [
          {
            text: 'Track Rental',
            onPress: () => navigation.navigate('RentalTracking', { rentalId: 1 }),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to book rental. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading packages...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Pickup Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pickup Location</Text>
          <View style={styles.locationCard}>
            <View style={styles.locationDot} />
            <Text style={styles.locationText} numberOfLines={2}>
              {pickupLocation?.address || 'Current Location'}
            </Text>
          </View>
        </View>

        {/* Vehicle Type Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Vehicle Type</Text>
          <View style={styles.vehicleTypes}>
            {VEHICLE_TYPES.map((vehicle) => (
              <TouchableOpacity
                key={vehicle.type}
                style={[
                  styles.vehicleCard,
                  selectedVehicleType === vehicle.type && styles.vehicleCardSelected,
                ]}
                onPress={() => {
                  setSelectedVehicleType(vehicle.type);
                  setSelectedPackage(null);
                }}
              >
                <Text style={styles.vehicleIcon}>{vehicle.icon}</Text>
                <Text
                  style={[
                    styles.vehicleLabel,
                    selectedVehicleType === vehicle.type && styles.vehicleLabelSelected,
                  ]}
                >
                  {vehicle.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date/Time Picker */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Start Time</Text>
          <View style={styles.dateTimeRow}>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateTimeIcon}>📅</Text>
              <Text style={styles.dateTimeText}>{formatDate(startDate)}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={styles.dateTimeIcon}>🕐</Text>
              <Text style={styles.dateTimeText}>{formatTime(startDate)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onChange={handleDateChange}
            minimumDate={new Date()}
          />
        )}

        {showTimePicker && (
          <DateTimePicker
            value={startDate}
            mode="time"
            display="default"
            onChange={handleTimeChange}
          />
        )}

        {/* Package Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Package</Text>
          {packageGroups.map((group) => {
            const pkg = group.packages[selectedVehicleType];
            const isSelected = selectedPackage?.id === pkg?.id;
            return (
              <TouchableOpacity
                key={`${group.hours}-${group.kilometers}`}
                style={[styles.packageCard, isSelected && styles.packageCardSelected]}
                onPress={() => handleSelectPackage(group)}
              >
                <View style={styles.packageInfo}>
                  <Text style={[styles.packageTitle, isSelected && styles.packageTitleSelected]}>
                    {group.hours} Hours / {group.kilometers} KM
                  </Text>
                  <Text style={styles.packageSubtitle}>
                    Extra: Rs {pkg?.extraHourRate}/hr, Rs {pkg?.extraKmRate}/km
                  </Text>
                </View>
                <Text style={[styles.packagePrice, isSelected && styles.packagePriceSelected]}>
                  Rs {pkg?.basePrice || '-'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Fare Breakdown */}
        {selectedPackage && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fare Breakdown</Text>
            <View style={styles.fareCard}>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Base Fare ({selectedPackage.hours}hr / {selectedPackage.kilometers}km)</Text>
                <Text style={styles.fareValue}>Rs {selectedPackage.basePrice}</Text>
              </View>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Extra Hour Rate</Text>
                <Text style={styles.fareValue}>Rs {selectedPackage.extraHourRate}/hr</Text>
              </View>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Extra KM Rate</Text>
                <Text style={styles.fareValue}>Rs {selectedPackage.extraKmRate}/km</Text>
              </View>
              <View style={styles.fareDivider} />
              <View style={styles.fareRow}>
                <Text style={styles.fareTotalLabel}>Total (Base)</Text>
                <Text style={styles.fareTotalValue}>Rs {selectedPackage.basePrice}</Text>
              </View>
              <Text style={styles.fareNote}>
                * Extra charges apply for usage beyond included hours/km
              </Text>
            </View>
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Book Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.bookButton, !selectedPackage && styles.bookButtonDisabled]}
          onPress={handleBookRental}
          disabled={!selectedPackage || booking}
        >
          {booking ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.bookButtonText}>
              {selectedPackage
                ? `Book for Rs ${selectedPackage.basePrice}`
                : 'Select a Package'}
            </Text>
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
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 16,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    padding: 14,
    borderRadius: 12,
  },
  locationDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22c55e',
    marginRight: 12,
  },
  locationText: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
  },
  vehicleTypes: {
    flexDirection: 'row',
    gap: 12,
  },
  vehicleCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  vehicleCardSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  vehicleIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  vehicleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  vehicleLabelSelected: {
    color: '#2563eb',
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateTimeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    gap: 8,
  },
  dateTimeIcon: {
    fontSize: 18,
  },
  dateTimeText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#374151',
  },
  packageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f9fafb',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    marginBottom: 10,
  },
  packageCardSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  packageInfo: {
    flex: 1,
  },
  packageTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  packageTitleSelected: {
    color: '#2563eb',
  },
  packageSubtitle: {
    fontSize: 12,
    color: '#6b7280',
  },
  packagePrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  packagePriceSelected: {
    color: '#2563eb',
  },
  fareCard: {
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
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
  fareDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 10,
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
  fareNote: {
    fontSize: 12,
    color: '#9ca3af',
    fontStyle: 'italic',
    marginTop: 8,
  },
  bottomPadding: {
    height: 100,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  bookButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
