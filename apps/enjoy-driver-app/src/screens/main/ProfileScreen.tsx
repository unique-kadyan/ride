import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { useAuthStore } from '../../store/authStore';

export default function ProfileScreen() {
  const { driver, logout } = useAuthStore();

  // Outstation Preferences State
  const [outstationEnabled, setOutstationEnabled] = useState(false);
  const [showOutstationPrefs, setShowOutstationPrefs] = useState(false);
  const [preferredRoutes, setPreferredRoutes] = useState<string[]>([]);
  const [minAdvanceBooking, setMinAdvanceBooking] = useState('24');
  const [newRoute, setNewRoute] = useState('');

  const menuItems = [
    { icon: '👤', title: 'Edit Profile', onPress: () => {} },
    { icon: '🚗', title: 'Vehicle Details', onPress: () => {} },
    { icon: '📄', title: 'Documents', onPress: () => {} },
    { icon: '💳', title: 'Bank Account', onPress: () => {} },
    { icon: '📊', title: 'Performance', onPress: () => {} },
    { icon: '⭐', title: 'Ratings & Reviews', onPress: () => {} },
    { icon: '❓', title: 'Help & Support', onPress: () => {} },
    { icon: '📜', title: 'Terms & Privacy', onPress: () => {} },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {driver?.name?.[0] || driver?.phone?.[0] || 'D'}
          </Text>
        </View>
        <Text style={styles.driverName}>{driver?.name || 'Driver'}</Text>
        <Text style={styles.driverPhone}>+91 {driver?.phone}</Text>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>4.8</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>245</Text>
            <Text style={styles.statLabel}>Rides</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>2y</Text>
            <Text style={styles.statLabel}>Experience</Text>
          </View>
        </View>
      </View>

      <View style={styles.kycCard}>
        <Text style={styles.kycTitle}>KYC Status</Text>
        <View style={styles.kycBadge}>
          <Text style={styles.kycBadgeText}>V Verified</Text>
        </View>
      </View>

      {/* Outstation Preferences Card */}
      <View style={styles.outstationCard}>
        <View style={styles.outstationHeader}>
          <View style={styles.outstationHeaderLeft}>
            <Text style={styles.outstationIcon}>oo</Text>
            <View>
              <Text style={styles.outstationTitle}>Outstation Rides</Text>
              <Text style={styles.outstationSubtitle}>Accept long-distance trips</Text>
            </View>
          </View>
          <Switch
            value={outstationEnabled}
            onValueChange={(value) => {
              setOutstationEnabled(value);
              if (value) setShowOutstationPrefs(true);
            }}
            trackColor={{ false: '#d1d5db', true: '#86efac' }}
            thumbColor={outstationEnabled ? '#10b981' : '#f4f4f5'}
          />
        </View>

        {outstationEnabled && (
          <TouchableOpacity
            style={styles.prefsToggle}
            onPress={() => setShowOutstationPrefs(!showOutstationPrefs)}
          >
            <Text style={styles.prefsToggleText}>
              {showOutstationPrefs ? 'Hide Preferences' : 'Show Preferences'}
            </Text>
            <Text style={styles.prefsToggleArrow}>{showOutstationPrefs ? '^' : 'v'}</Text>
          </TouchableOpacity>
        )}

        {outstationEnabled && showOutstationPrefs && (
          <View style={styles.prefsContainer}>
            {/* Minimum Advance Booking */}
            <View style={styles.prefItem}>
              <Text style={styles.prefLabel}>Minimum Advance Booking</Text>
              <View style={styles.prefInputRow}>
                <TextInput
                  style={styles.prefInput}
                  value={minAdvanceBooking}
                  onChangeText={setMinAdvanceBooking}
                  keyboardType="numeric"
                  placeholder="24"
                />
                <Text style={styles.prefInputSuffix}>hours</Text>
              </View>
            </View>

            {/* Preferred Routes */}
            <View style={styles.prefItem}>
              <Text style={styles.prefLabel}>Preferred Routes</Text>
              <Text style={styles.prefHint}>Add cities you prefer for outstation trips</Text>

              <View style={styles.routeInputRow}>
                <TextInput
                  style={styles.routeInput}
                  value={newRoute}
                  onChangeText={setNewRoute}
                  placeholder="e.g., Delhi-Agra"
                  placeholderTextColor="#9ca3af"
                />
                <TouchableOpacity
                  style={styles.addRouteButton}
                  onPress={() => {
                    if (newRoute.trim()) {
                      setPreferredRoutes([...preferredRoutes, newRoute.trim()]);
                      setNewRoute('');
                    }
                  }}
                >
                  <Text style={styles.addRouteButtonText}>Add</Text>
                </TouchableOpacity>
              </View>

              {preferredRoutes.length > 0 && (
                <View style={styles.routesList}>
                  {preferredRoutes.map((route, index) => (
                    <View key={index} style={styles.routeChip}>
                      <Text style={styles.routeChipText}>{route}</Text>
                      <TouchableOpacity
                        onPress={() => {
                          setPreferredRoutes(preferredRoutes.filter((_, i) => i !== index));
                        }}
                      >
                        <Text style={styles.routeChipRemove}>x</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Save Button */}
            <TouchableOpacity
              style={styles.savePrefsButton}
              onPress={() => {
                Alert.alert('Preferences Saved', 'Your outstation preferences have been updated.');
              }}
            >
              <Text style={styles.savePrefsButtonText}>Save Preferences</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={item.onPress}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuTitle}>{item.title}</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Driver App v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  profileHeader: {
    backgroundColor: '#10b981',
    alignItems: 'center',
    paddingVertical: 32,
    paddingBottom: 48,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#10b981',
  },
  driverName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  driverPhone: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 16,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  kycCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: -24,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  kycTitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  kycBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  kycBadgeText: {
    color: '#10b981',
    fontWeight: '600',
    fontSize: 12,
  },
  menuContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 16,
  },
  menuTitle: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
  },
  menuArrow: {
    fontSize: 20,
    color: '#9ca3af',
  },
  logoutButton: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 24,
    marginBottom: 32,
  },
  outstationCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  outstationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  outstationHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  outstationIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  outstationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  outstationSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  prefsToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  prefsToggleText: {
    fontSize: 14,
    color: '#2563eb',
    marginRight: 4,
  },
  prefsToggleArrow: {
    fontSize: 12,
    color: '#2563eb',
  },
  prefsContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  prefItem: {
    marginBottom: 16,
  },
  prefLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  prefHint: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 8,
  },
  prefInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prefInput: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    width: 80,
    fontSize: 16,
    textAlign: 'center',
  },
  prefInputSuffix: {
    marginLeft: 8,
    fontSize: 14,
    color: '#6b7280',
  },
  routeInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  routeInput: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 14,
  },
  addRouteButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 20,
    justifyContent: 'center',
    borderRadius: 8,
  },
  addRouteButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  routesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 8,
  },
  routeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  routeChipText: {
    fontSize: 13,
    color: '#2563eb',
    marginRight: 8,
  },
  routeChipRemove: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '600',
  },
  savePrefsButton: {
    backgroundColor: '#10b981',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  savePrefsButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
