import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface DriverCancelRateProps {
  rate: number; // 0-100 percentage
}

export default function DriverCancelRate({ rate }: DriverCancelRateProps) {
  const color = rate < 5 ? '#16a34a' : rate < 10 ? '#f59e0b' : '#ef4444';
  const bg = rate < 5 ? '#f0fdf4' : rate < 10 ? '#fffbeb' : '#fef2f2';
  const label = rate < 5 ? 'Very reliable' : rate < 10 ? 'Good' : 'High cancel rate';

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Ionicons name="stats-chart" size={12} color={color} />
      <Text style={[styles.text, { color }]}>{rate}% cancel rate</Text>
      <Text style={[styles.dot, { color }]}>·</Text>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
  dot: {
    fontSize: 11,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
  },
});
