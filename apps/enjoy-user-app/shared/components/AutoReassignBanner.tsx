import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AutoReassignBannerProps {
  onReassigned?: () => void;
  onTimeout?: () => void;
}

export default function AutoReassignBanner({ onReassigned, onTimeout: _onTimeout }: AutoReassignBannerProps) {
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [reassigned, setReassigned] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Simulate driver found
          setReassigned(true);
          onReassigned?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (reassigned) {
    return (
      <View style={styles.successBanner}>
        <Ionicons name="checkmark-circle" size={20} color="#16a34a" />
        <Text style={styles.successText}>New driver found! Your ride continues.</Text>
      </View>
    );
  }

  return (
    <View style={styles.banner}>
      <View style={styles.header}>
        <Ionicons name="refresh" size={18} color="#f59e0b" />
        <Text style={styles.title}>Finding a new driver...</Text>
      </View>
      <View style={styles.content}>
        <ActivityIndicator size="small" color="#f59e0b" />
        <Text style={styles.timer}>Auto-reassigning in {secondsLeft}s</Text>
      </View>
      <View style={styles.guarantee}>
        <Ionicons name="shield-checkmark" size={12} color="#2563eb" />
        <Text style={styles.guaranteeText}>3 cancellations = free ride guarantee</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#fffbeb',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#fde68a',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400e',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  timer: {
    fontSize: 14,
    color: '#b45309',
    fontWeight: '500',
  },
  guarantee: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#eff6ff',
    padding: 8,
    borderRadius: 8,
  },
  guaranteeText: {
    fontSize: 11,
    color: '#1e40af',
    fontWeight: '500',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 16,
  },
  successText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#166534',
  },
});
