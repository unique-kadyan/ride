import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function PinVerificationScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { ridePin = '4829', driverName = 'Driver' } = route.params || {};
  const [verified, setVerified] = useState(false);
  const [waiting, setWaiting] = useState(true);

  // Simulate waiting for driver to enter PIN
  useEffect(() => {
    const timer = setTimeout(() => {
      setVerified(true);
      setWaiting(false);
      // Auto-navigate after verification
      setTimeout(() => navigation.goBack(), 2000);
    }, 8000); // Simulate 8 seconds wait

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Safety Badge */}
        <View style={styles.safetyBadge}>
          <Ionicons name="shield-checkmark" size={20} color="#ec4899" />
          <Text style={styles.safetyText}>Women Safety Ride</Text>
        </View>

        {verified ? (
          <View style={styles.verifiedSection}>
            <View style={styles.verifiedIcon}>
              <Ionicons name="checkmark-circle" size={56} color="#16a34a" />
            </View>
            <Text style={styles.verifiedTitle}>PIN Verified!</Text>
            <Text style={styles.verifiedSubtitle}>Your ride is starting safely</Text>
          </View>
        ) : (
          <>
            <Text style={styles.title}>Share this PIN with your driver</Text>
            <Text style={styles.subtitle}>
              {driverName} must enter this PIN to start the ride
            </Text>

            {/* PIN Display */}
            <View style={styles.pinContainer}>
              {ridePin.split('').map((digit: string, idx: number) => (
                <View key={idx} style={styles.pinBox}>
                  <Text style={styles.pinDigit}>{digit}</Text>
                </View>
              ))}
            </View>

            <View style={styles.noteCard}>
              <Ionicons name="information-circle" size={18} color="#ec4899" />
              <Text style={styles.noteText}>
                Only share this PIN when you feel safe. The driver cannot start the ride without it.
              </Text>
            </View>

            {waiting && (
              <View style={styles.waitingRow}>
                <ActivityIndicator size="small" color="#ec4899" />
                <Text style={styles.waitingText}>Waiting for driver to enter PIN...</Text>
              </View>
            )}
          </>
        )}

        {/* Safety Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>Safety tips</Text>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark" size={14} color="#16a34a" />
            <Text style={styles.tipText}>Check vehicle number before getting in</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark" size={14} color="#16a34a" />
            <Text style={styles.tipText}>Share your ride with trusted contacts</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark" size={14} color="#16a34a" />
            <Text style={styles.tipText}>Use SOS if you feel unsafe at any time</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf2f8', padding: 16, justifyContent: 'center' },
  card: {
    backgroundColor: '#fff', borderRadius: 24, padding: 28,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 6,
  },
  safetyBadge: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, marginBottom: 24,
  },
  safetyText: { fontSize: 15, fontWeight: '700', color: '#ec4899' },
  title: { fontSize: 20, fontWeight: '700', color: '#111827', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginBottom: 24 },
  pinContainer: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 24 },
  pinBox: {
    width: 56, height: 64, borderRadius: 14, backgroundColor: '#fdf2f8',
    justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#f9a8d4',
  },
  pinDigit: { fontSize: 28, fontWeight: '800', color: '#be185d' },
  noteCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: '#fdf2f8', padding: 14, borderRadius: 12, marginBottom: 20,
  },
  noteText: { flex: 1, fontSize: 13, color: '#9d174d', lineHeight: 18 },
  waitingRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, marginBottom: 20,
  },
  waitingText: { fontSize: 14, color: '#ec4899', fontWeight: '500' },
  verifiedSection: { alignItems: 'center', marginVertical: 30 },
  verifiedIcon: { marginBottom: 16 },
  verifiedTitle: { fontSize: 22, fontWeight: '700', color: '#16a34a' },
  verifiedSubtitle: { fontSize: 14, color: '#6b7280', marginTop: 6 },
  tipsSection: {
    backgroundColor: '#f0fdf4', borderRadius: 12, padding: 16, marginTop: 8,
  },
  tipsTitle: { fontSize: 14, fontWeight: '600', color: '#166534', marginBottom: 10 },
  tipItem: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  tipText: { fontSize: 13, color: '#166534' },
});
