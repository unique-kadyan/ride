import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Switch,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';

const { width, height } = Dimensions.get('window');

// Mock incentive data for the banner
interface ActiveIncentive {
  id: number;
  name: string;
  currentProgress: number;
  target: number;
  bonusAmount: number;
  type: string;
}

export default function HomeScreen() {
  const navigation = useNavigation();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const { driver, setOnlineStatus } = useAuthStore();
  const [isOnline, setIsOnline] = useState(driver?.isOnline || false);

  // Mock active incentive for banner
  const [activeIncentive] = useState<ActiveIncentive | null>({
    id: 1,
    name: 'Complete 10 rides today',
    currentProgress: 7,
    target: 10,
    bonusAmount: 200,
    type: 'RIDES_COUNT',
  });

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

  const handleToggleOnline = (value: boolean) => {
    setIsOnline(value);
    setOnlineStatus(value);
    // TODO: Call API to update driver status
  };

  // Mock earnings data
  const todayEarnings = 1850;
  const todayRides = 8;

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: location?.coords.latitude || 28.6139,
          longitude: location?.coords.longitude || 77.209,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        showsUserLocation
        showsMyLocationButton
      />

      <SafeAreaView style={styles.header}>
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>
              {isOnline ? 'You are Online' : 'You are Offline'}
            </Text>
            <Switch
              value={isOnline}
              onValueChange={handleToggleOnline}
              trackColor={{ false: '#d1d5db', true: '#a7f3d0' }}
              thumbColor={isOnline ? '#10b981' : '#9ca3af'}
            />
          </View>
          {!isOnline && (
            <Text style={styles.offlineHint}>
              Go online to start receiving ride requests
            </Text>
          )}
        </View>
      </SafeAreaView>

      <SafeAreaView style={styles.bottomSheet} edges={['bottom']}>
        {/* Active Incentive Banner */}
        {activeIncentive && isOnline && (
          <TouchableOpacity
            style={styles.incentiveBanner}
            onPress={() => (navigation as any).navigate('IncentivesTab')}
          >
            <View style={styles.incentiveBannerLeft}>
              <View style={styles.incentiveIconContainer}>
                <Ionicons name="flame" size={20} color="#f59e0b" />
              </View>
              <View style={styles.incentiveBannerInfo}>
                <Text style={styles.incentiveBannerTitle}>{activeIncentive.name}</Text>
                <View style={styles.incentiveProgressRow}>
                  <View style={styles.incentiveProgressBar}>
                    <View
                      style={[
                        styles.incentiveProgressFill,
                        { width: `${(activeIncentive.currentProgress / activeIncentive.target) * 100}%` }
                      ]}
                    />
                  </View>
                  <Text style={styles.incentiveProgressText}>
                    {activeIncentive.currentProgress}/{activeIncentive.target}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.incentiveBannerRight}>
              <Text style={styles.incentiveBonusAmount}>{'\u20B9'}{activeIncentive.bonusAmount}</Text>
              <Ionicons name="chevron-forward" size={16} color="#10b981" />
            </View>
          </TouchableOpacity>
        )}

        <View style={styles.earningsCard}>
          <View style={styles.earningItem}>
            <Text style={styles.earningLabel}>Today&apos;s Earnings</Text>
            <Text style={styles.earningValue}>{'\u20B9'}{todayEarnings}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.earningItem}>
            <Text style={styles.earningLabel}>Rides Completed</Text>
            <Text style={styles.earningValue}>{todayRides}</Text>
          </View>
        </View>

        {/* Subscription Banner */}
        {driver?.subscriptionType === 'COMMISSION' || !driver?.subscriptionType ? (
          <TouchableOpacity
            style={styles.subscriptionBanner}
            onPress={() => (navigation as any).navigate('DriverSubscription')}
          >
            <Ionicons name="wallet" size={20} color="#10b981" />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.subBannerTitle}>Keep 100% of your fares</Text>
              <Text style={styles.subBannerSubtitle}>Subscribe from just {'\u20B9'}99/day</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#10b981" />
          </TouchableOpacity>
        ) : (
          <View style={styles.activeSubBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#16a34a" />
            <Text style={styles.activeSubText}>You keep 100% of fares</Text>
          </View>
        )}

        {isOnline && (
          <View style={styles.waitingCard}>
            <Ionicons name="car" size={24} color="#6b7280" style={{ marginBottom: 6 }} />
            <Text style={styles.waitingText}>Waiting for ride requests...</Text>
            <Text style={styles.waitingHint}>Stay online to receive rides</Text>
          </View>
        )}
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
    height,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  offlineHint: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  earningsCard: {
    flexDirection: 'row',
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  earningItem: {
    flex: 1,
    alignItems: 'center',
  },
  earningLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  earningValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  divider: {
    width: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 16,
  },
  waitingCard: {
    alignItems: 'center',
    padding: 20,
  },
  waitingIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  waitingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  waitingHint: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  incentiveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ecfdf5',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  incentiveBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  incentiveIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fef3c7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  incentiveBannerInfo: {
    flex: 1,
  },
  incentiveBannerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  incentiveProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  incentiveProgressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#d1fae5',
    borderRadius: 3,
    overflow: 'hidden',
  },
  incentiveProgressFill: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: 3,
  },
  incentiveProgressText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#10b981',
  },
  incentiveBannerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 12,
  },
  incentiveBonusAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10b981',
  },
  subscriptionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    padding: 14,
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  subBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#166534',
  },
  subBannerSubtitle: {
    fontSize: 12,
    color: '#16a34a',
    marginTop: 1,
  },
  activeSubBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdf4',
    padding: 10,
    borderRadius: 10,
    marginTop: 12,
    gap: 6,
  },
  activeSubText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#16a34a',
  },
});
