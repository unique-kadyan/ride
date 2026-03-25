import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import apiClient from '../../../shared/services/apiClient';

interface PointsPackage {
  id: number;
  name: string;
  points: number;
  price: number;
  bonusPoints: number;
  totalPoints: number;
  description: string;
}

export default function BuyPointsScreen() {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [packages, setPackages] = useState<PointsPackage[]>([]);
  const [purchasing, setPurchasing] = useState<number | null>(null);
  const [currentPoints, setCurrentPoints] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const userId = user?.id || 1;
      const [packagesRes, statusRes] = await Promise.all([
        apiClient.request({ method: 'GET', url: '/loyalty/points-packages' }),
        apiClient.request({ method: 'GET', url: `/loyalty/${userId}` }),
      ]);
      setPackages(packagesRes.data as PointsPackage[]);
      setCurrentPoints((statusRes.data as any).points || 0);
    } catch (error) {
      console.log('Error loading packages:', error);
      // Mock data for development
      setPackages([
        { id: 1, name: 'Starter Pack', points: 100, price: 79, bonusPoints: 10, totalPoints: 110, description: 'Get started with 110 points' },
        { id: 2, name: 'Value Pack', points: 500, price: 349, bonusPoints: 75, totalPoints: 575, description: 'Best value! 575 points for just Rs 349' },
        { id: 3, name: 'Super Pack', points: 1000, price: 649, bonusPoints: 200, totalPoints: 1200, description: '1200 points with 200 bonus!' },
        { id: 4, name: 'Mega Pack', points: 2500, price: 1499, bonusPoints: 750, totalPoints: 3250, description: 'Mega savings! 3250 points' },
      ]);
      setCurrentPoints(750);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyPackage = async (pkg: PointsPackage) => {
    try {
      setPurchasing(pkg.id);
      const userId = user?.id || 1;

      // Initiate purchase
      const response = await apiClient.request({
        method: 'POST',
        url: '/loyalty/buy-points',
        data: { userId, packageId: pkg.id },
      });

      const { orderId } = response.data as any;

      // In production, this would open Razorpay payment flow
      // For now, auto-complete the purchase (dev mode)
      await apiClient.request({
        method: 'POST',
        url: `/loyalty/buy-points/complete?orderId=${orderId}`,
      });

      Alert.alert(
        'Purchase Successful!',
        `You've received ${pkg.totalPoints} points (${pkg.points} + ${pkg.bonusPoints} bonus)`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('Purchase Failed', error.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setPurchasing(null);
    }
  };

  const getSavingsPercentage = (pkg: PointsPackage) => {
    const regularPrice = pkg.totalPoints; // 1 point = Rs 1
    const savings = ((regularPrice - pkg.price) / regularPrice) * 100;
    return Math.round(savings);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Current Balance */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Current Balance</Text>
        <Text style={styles.balanceValue}>{currentPoints.toLocaleString()}</Text>
        <Text style={styles.balanceSubtext}>points</Text>
      </View>

      {/* Info Banner */}
      <View style={styles.infoBanner}>
        <Text style={styles.infoText}>1 point = Rs 1 discount on rides</Text>
      </View>

      {/* Packages */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Choose a Package</Text>
        {packages.map((pkg) => {
          const savings = getSavingsPercentage(pkg);
          const isBestValue = pkg.name === 'Value Pack';

          return (
            <TouchableOpacity
              key={pkg.id}
              style={[styles.packageCard, isBestValue && styles.bestValueCard]}
              onPress={() => handleBuyPackage(pkg)}
              disabled={purchasing !== null}
            >
              {isBestValue && (
                <View style={styles.bestValueBadge}>
                  <Text style={styles.bestValueText}>BEST VALUE</Text>
                </View>
              )}
              {pkg.bonusPoints > 0 && (
                <View style={styles.bonusBadge}>
                  <Text style={styles.bonusText}>+{pkg.bonusPoints} BONUS</Text>
                </View>
              )}

              <View style={styles.packageHeader}>
                <Text style={styles.packageName}>{pkg.name}</Text>
                <View style={styles.priceContainer}>
                  <Text style={styles.packagePrice}>Rs {pkg.price}</Text>
                  {savings > 0 && (
                    <Text style={styles.savingsText}>Save {savings}%</Text>
                  )}
                </View>
              </View>

              <Text style={styles.packageDescription}>{pkg.description}</Text>

              <View style={styles.pointsBreakdown}>
                <View style={styles.pointsRow}>
                  <Text style={styles.pointsLabel}>Base Points</Text>
                  <Text style={styles.pointsAmount}>{pkg.points}</Text>
                </View>
                {pkg.bonusPoints > 0 && (
                  <View style={styles.pointsRow}>
                    <Text style={styles.pointsLabel}>Bonus Points</Text>
                    <Text style={[styles.pointsAmount, styles.bonusColor]}>+{pkg.bonusPoints}</Text>
                  </View>
                )}
                <View style={[styles.pointsRow, styles.totalRow]}>
                  <Text style={styles.totalLabel}>Total Points</Text>
                  <Text style={styles.totalAmount}>{pkg.totalPoints}</Text>
                </View>
              </View>

              <View style={styles.buyButton}>
                {purchasing === pkg.id ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.buyButtonText}>Buy for Rs {pkg.price}</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* How it works */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How it Works</Text>
        <View style={styles.stepCard}>
          {[
            { step: '1', title: 'Choose a Package', desc: 'Select a points package that suits you' },
            { step: '2', title: 'Make Payment', desc: 'Pay securely via UPI, card, or wallet' },
            { step: '3', title: 'Get Points Instantly', desc: 'Points are credited to your account immediately' },
            { step: '4', title: 'Use on Rides', desc: 'Apply points as discount on any ride booking' },
          ].map((item) => (
            <View key={item.step} style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{item.step}</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>{item.title}</Text>
                <Text style={styles.stepDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  balanceCard: {
    margin: 16, padding: 24, borderRadius: 20,
    backgroundColor: '#2563eb', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 5,
  },
  balanceLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  balanceValue: { fontSize: 48, fontWeight: '800', color: '#fff', marginVertical: 4 },
  balanceSubtext: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  infoBanner: {
    marginHorizontal: 16, padding: 12, borderRadius: 10,
    backgroundColor: '#ecfdf5', borderWidth: 1, borderColor: '#a7f3d0',
  },
  infoText: { fontSize: 14, color: '#065f46', textAlign: 'center', fontWeight: '600' },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 12 },
  packageCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  bestValueCard: { borderColor: '#2563eb', borderWidth: 2 },
  bestValueBadge: {
    position: 'absolute', top: -10, right: 16,
    backgroundColor: '#2563eb', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12,
  },
  bestValueText: { fontSize: 10, fontWeight: '700', color: '#fff', letterSpacing: 1 },
  bonusBadge: {
    position: 'absolute', top: -10, left: 16,
    backgroundColor: '#10b981', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
  },
  bonusText: { fontSize: 10, fontWeight: '700', color: '#fff' },
  packageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, marginTop: 4 },
  packageName: { fontSize: 18, fontWeight: '700', color: '#111827' },
  priceContainer: { alignItems: 'flex-end' },
  packagePrice: { fontSize: 20, fontWeight: '800', color: '#2563eb' },
  savingsText: { fontSize: 11, color: '#10b981', fontWeight: '600', marginTop: 2 },
  packageDescription: { fontSize: 13, color: '#6b7280', marginBottom: 16 },
  pointsBreakdown: {
    backgroundColor: '#f9fafb', borderRadius: 10, padding: 12, marginBottom: 16,
  },
  pointsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  pointsLabel: { fontSize: 13, color: '#6b7280' },
  pointsAmount: { fontSize: 13, fontWeight: '600', color: '#111827' },
  bonusColor: { color: '#10b981' },
  totalRow: { borderTopWidth: 1, borderTopColor: '#e5e7eb', marginTop: 4, paddingTop: 8 },
  totalLabel: { fontSize: 14, fontWeight: '700', color: '#111827' },
  totalAmount: { fontSize: 14, fontWeight: '800', color: '#2563eb' },
  buyButton: {
    backgroundColor: '#2563eb', borderRadius: 12, paddingVertical: 14, alignItems: 'center',
  },
  buyButtonText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  stepCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20 },
  stepItem: { flexDirection: 'row', marginBottom: 16 },
  stepNumber: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#eff6ff', alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  stepNumberText: { fontSize: 14, fontWeight: '700', color: '#2563eb' },
  stepContent: { flex: 1 },
  stepTitle: { fontSize: 14, fontWeight: '600', color: '#111827' },
  stepDesc: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  bottomPadding: { height: 32 },
});
