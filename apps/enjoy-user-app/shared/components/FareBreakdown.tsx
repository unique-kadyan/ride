import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FareBreakdownProps {
  distance: number;
  perKmRate: number;
  baseFare: number;
  vehicleMultiplier: number;
  vehicleName: string;
  totalFare: number;
  isLocked?: boolean;
}

export default function FareBreakdown({
  distance,
  perKmRate,
  baseFare,
  vehicleMultiplier,
  vehicleName,
  totalFare,
  isLocked = true,
}: FareBreakdownProps) {
  const [expanded, setExpanded] = useState(false);

  const distanceCharge = distance * perKmRate;
  const vehicleCharge = Math.round((baseFare - 50) * (vehicleMultiplier - 1));

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.header} onPress={() => setExpanded(!expanded)}>
        <View style={styles.headerLeft}>
          {isLocked && <Ionicons name="lock-closed" size={14} color="#16a34a" style={{ marginRight: 6 }} />}
          <Text style={styles.headerText}>Fare Details</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.totalText}>{'\u20B9'}{totalFare}</Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color="#6b7280" />
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.breakdown}>
          <Row label="Base fare" value={50} />
          <Row label={`Distance (${distance} km x \u20B9${perKmRate})`} value={distanceCharge} />
          {vehicleMultiplier > 1 && (
            <Row label={`${vehicleName} premium`} value={vehicleCharge} />
          )}
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{'\u20B9'}{totalFare}</Text>
          </View>
          {isLocked && (
            <View style={styles.lockNote}>
              <Ionicons name="shield-checkmark" size={12} color="#16a34a" />
              <Text style={styles.lockNoteText}>This fare is locked and won&apos;t change</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{'\u20B9'}{Math.round(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  totalText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  breakdown: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  label: {
    fontSize: 13,
    color: '#6b7280',
  },
  value: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 6,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#16a34a',
  },
  lockNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 8,
  },
  lockNoteText: {
    fontSize: 11,
    color: '#16a34a',
    fontWeight: '500',
  },
});
