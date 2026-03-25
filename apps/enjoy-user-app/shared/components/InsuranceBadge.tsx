import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function InsuranceBadge({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <View style={styles.compact}>
        <Ionicons name="shield-checkmark" size={10} color="#2563eb" />
        <Text style={styles.compactText}>Insured</Text>
      </View>
    );
  }

  return (
    <View style={styles.badge}>
      <Ionicons name="shield-checkmark" size={16} color="#2563eb" />
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>Ride Insured</Text>
        <Text style={styles.subtitle}>Accident cover up to {'\u20B9'}5,00,000</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    padding: 12,
    borderRadius: 10,
    gap: 10,
    marginBottom: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e40af',
  },
  subtitle: {
    fontSize: 11,
    color: '#3b82f6',
    marginTop: 1,
  },
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  compactText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#2563eb',
  },
});
