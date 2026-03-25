import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PriceLockBadgeProps {
  fare: number;
  compact?: boolean;
}

export default function PriceLockBadge({ fare, compact = false }: PriceLockBadgeProps) {
  if (compact) {
    return (
      <View style={styles.compactBadge}>
        <Ionicons name="lock-closed" size={10} color="#16a34a" />
        <Text style={styles.compactText}>Price Locked</Text>
      </View>
    );
  }

  return (
    <View style={styles.badge}>
      <View style={styles.iconRow}>
        <Ionicons name="lock-closed" size={16} color="#16a34a" />
        <Text style={styles.title}>Price Locked</Text>
      </View>
      <Text style={styles.fare}>{'\u20B9'}{fare.toLocaleString('en-IN')}</Text>
      <Text style={styles.guarantee}>Guaranteed - no surge, no surprises</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: '#16a34a',
  },
  fare: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
  },
  guarantee: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 4,
  },
  compactBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  compactText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#16a34a',
  },
});
