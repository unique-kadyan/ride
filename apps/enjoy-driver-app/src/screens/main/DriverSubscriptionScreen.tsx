import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';

const plans = [
  {
    id: 'DAILY',
    name: 'Daily',
    price: 99,
    period: '/day',
    commission: '0%',
    description: 'Perfect for occasional driving',
    features: ['Keep 100% of fares', 'No per-ride commission', 'Cancel anytime'],
    popular: false,
  },
  {
    id: 'WEEKLY',
    name: 'Weekly',
    price: 499,
    period: '/week',
    commission: '0%',
    description: 'Best value for regular drivers',
    features: ['Keep 100% of fares', 'No per-ride commission', 'Priority ride requests', 'Save \u20B9194 vs daily'],
    popular: true,
  },
  {
    id: 'MONTHLY',
    name: 'Monthly',
    price: 1499,
    period: '/month',
    commission: '0%',
    description: 'Maximum savings for full-time',
    features: ['Keep 100% of fares', 'No per-ride commission', 'Priority ride requests', 'Premium support', 'Save \u20B91471 vs daily'],
    popular: false,
  },
];

export default function DriverSubscriptionScreen() {
  const navigation = useNavigation();
  const { driver } = useAuthStore();
  const [selectedPlan, setSelectedPlan] = useState('WEEKLY');
  const [autoRenew, setAutoRenew] = useState(true);
  const [subscribing, setSubscribing] = useState(false);

  // Mock current subscription
  const currentSubscription = driver?.subscriptionType !== 'NONE' && driver?.subscriptionType !== 'COMMISSION'
    ? { plan: driver?.subscriptionType || 'WEEKLY', expiresAt: '2026-03-22', daysLeft: 7 }
    : null;

  const handleSubscribe = async () => {
    const plan = plans.find(p => p.id === selectedPlan);
    if (!plan) return;

    Alert.alert(
      'Confirm Subscription',
      `Subscribe to ${plan.name} plan for \u20B9${plan.price}${plan.period}?\n\nYou'll keep 100% of your fares.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Subscribe',
          onPress: async () => {
            setSubscribing(true);
            // Simulate API call
            setTimeout(() => {
              setSubscribing(false);
              Alert.alert('Subscribed!', `Your ${plan.name} plan is now active. You keep 100% of all fares!`, [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            }, 1500);
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Current Status */}
      {currentSubscription ? (
        <View style={styles.activeCard}>
          <View style={styles.activeHeader}>
            <Ionicons name="checkmark-circle" size={24} color="#16a34a" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.activeTitle}>Active: {currentSubscription.plan} Plan</Text>
              <Text style={styles.activeSubtitle}>{currentSubscription.daysLeft} days remaining</Text>
            </View>
          </View>
          <View style={styles.savingsRow}>
            <Ionicons name="trending-up" size={16} color="#16a34a" />
            <Text style={styles.savingsText}>You&apos;ve saved {'\u20B9'}2,340 in commission this week</Text>
          </View>
        </View>
      ) : (
        <View style={styles.headerCard}>
          <Ionicons name="wallet" size={28} color="#2563eb" />
          <Text style={styles.headerTitle}>Keep 100% of Your Fares</Text>
          <Text style={styles.headerSubtitle}>
            Subscribe and say goodbye to per-ride commission. Earn more with every trip.
          </Text>
          <View style={styles.comparisonRow}>
            <View style={styles.comparisonItem}>
              <Text style={styles.comparisonLabel}>Without subscription</Text>
              <Text style={styles.comparisonBad}>20% commission</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color="#6b7280" />
            <View style={styles.comparisonItem}>
              <Text style={styles.comparisonLabel}>With subscription</Text>
              <Text style={styles.comparisonGood}>0% commission</Text>
            </View>
          </View>
        </View>
      )}

      {/* Plans */}
      <Text style={styles.sectionTitle}>Choose a Plan</Text>

      {plans.map((plan) => {
        const isSelected = selectedPlan === plan.id;
        return (
          <TouchableOpacity
            key={plan.id}
            style={[styles.planCard, isSelected && styles.planCardSelected, plan.popular && styles.planCardPopular]}
            onPress={() => setSelectedPlan(plan.id)}
            activeOpacity={0.7}
          >
            {plan.popular && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularText}>MOST POPULAR</Text>
              </View>
            )}
            <View style={styles.planHeader}>
              <View>
                <Text style={[styles.planName, isSelected && styles.planNameSelected]}>{plan.name}</Text>
                <Text style={styles.planDesc}>{plan.description}</Text>
              </View>
              <View style={styles.planPriceBox}>
                <Text style={[styles.planPrice, isSelected && styles.planPriceSelected]}>
                  {'\u20B9'}{plan.price}
                </Text>
                <Text style={styles.planPeriod}>{plan.period}</Text>
              </View>
            </View>
            <View style={styles.planFeatures}>
              {plan.features.map((feature, idx) => (
                <View key={idx} style={styles.featureRow}>
                  <Ionicons name="checkmark" size={14} color="#16a34a" />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>
            {isSelected && (
              <View style={styles.selectedBadge}>
                <Ionicons name="checkmark-circle" size={16} color="#2563eb" />
                <Text style={styles.selectedText}>Selected</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}

      {/* Auto-renew */}
      <View style={styles.autoRenewCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.autoRenewTitle}>Auto-renew</Text>
          <Text style={styles.autoRenewSubtitle}>Never miss a day of 0% commission</Text>
        </View>
        <Switch
          value={autoRenew}
          onValueChange={setAutoRenew}
          trackColor={{ false: '#e5e7eb', true: '#bbf7d0' }}
          thumbColor={autoRenew ? '#16a34a' : '#f4f4f5'}
        />
      </View>

      {/* Subscribe Button */}
      <TouchableOpacity
        style={[styles.subscribeButton, subscribing && styles.subscribeButtonDisabled]}
        onPress={handleSubscribe}
        disabled={subscribing}
        activeOpacity={0.8}
      >
        <Text style={styles.subscribeButtonText}>
          {subscribing ? 'Processing...' : `Subscribe - \u20B9${plans.find(p => p.id === selectedPlan)?.price}${plans.find(p => p.id === selectedPlan)?.period}`}
        </Text>
      </TouchableOpacity>

      {/* FAQ */}
      <View style={styles.faqCard}>
        <Text style={styles.faqTitle}>How it works</Text>
        <View style={styles.faqItem}>
          <Ionicons name="help-circle-outline" size={16} color="#6b7280" />
          <Text style={styles.faqText}>Subscribe to any plan and keep 100% of every fare you earn</Text>
        </View>
        <View style={styles.faqItem}>
          <Ionicons name="help-circle-outline" size={16} color="#6b7280" />
          <Text style={styles.faqText}>Cancel anytime - you&apos;ll only be charged for the current period</Text>
        </View>
        <View style={styles.faqItem}>
          <Ionicons name="help-circle-outline" size={16} color="#6b7280" />
          <Text style={styles.faqText}>Without a subscription, standard 20% commission applies</Text>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  activeCard: {
    backgroundColor: '#f0fdf4', borderRadius: 16, padding: 18, marginBottom: 20,
    borderWidth: 1, borderColor: '#bbf7d0',
  },
  activeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  activeTitle: { fontSize: 17, fontWeight: '700', color: '#166534' },
  activeSubtitle: { fontSize: 13, color: '#16a34a', marginTop: 2 },
  savingsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#dcfce7', padding: 10, borderRadius: 10 },
  savingsText: { fontSize: 13, color: '#166534', fontWeight: '500' },
  headerCard: {
    backgroundColor: '#eff6ff', borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 20,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#1e40af', marginTop: 10, textAlign: 'center' },
  headerSubtitle: { fontSize: 14, color: '#3b82f6', textAlign: 'center', marginTop: 6, lineHeight: 20 },
  comparisonRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 12 },
  comparisonItem: { alignItems: 'center', flex: 1 },
  comparisonLabel: { fontSize: 11, color: '#6b7280', marginBottom: 4 },
  comparisonBad: { fontSize: 16, fontWeight: '700', color: '#ef4444' },
  comparisonGood: { fontSize: 16, fontWeight: '700', color: '#16a34a' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 14 },
  planCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 18, marginBottom: 12,
    borderWidth: 2, borderColor: 'transparent',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 2,
  },
  planCardSelected: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  planCardPopular: { borderColor: '#f59e0b' },
  popularBadge: {
    position: 'absolute', top: -10, right: 16, backgroundColor: '#f59e0b',
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8,
  },
  popularText: { fontSize: 10, fontWeight: '700', color: '#fff', letterSpacing: 0.5 },
  planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  planName: { fontSize: 18, fontWeight: '700', color: '#111827' },
  planNameSelected: { color: '#2563eb' },
  planDesc: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  planPriceBox: { alignItems: 'flex-end' },
  planPrice: { fontSize: 22, fontWeight: '800', color: '#111827' },
  planPriceSelected: { color: '#2563eb' },
  planPeriod: { fontSize: 12, color: '#6b7280' },
  planFeatures: { gap: 6 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  featureText: { fontSize: 13, color: '#374151' },
  selectedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12,
    paddingTop: 12, borderTopWidth: 1, borderTopColor: '#e0e7ff', justifyContent: 'center',
  },
  selectedText: { fontSize: 13, fontWeight: '600', color: '#2563eb' },
  autoRenewCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    padding: 16, borderRadius: 12, marginBottom: 20,
  },
  autoRenewTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  autoRenewSubtitle: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  subscribeButton: {
    backgroundColor: '#10b981', paddingVertical: 18, borderRadius: 16, alignItems: 'center',
    marginBottom: 20, shadowColor: '#10b981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  subscribeButtonDisabled: { backgroundColor: '#6ee7b7', shadowOpacity: 0 },
  subscribeButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  faqCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 10 },
  faqTitle: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 4 },
  faqItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  faqText: { flex: 1, fontSize: 13, color: '#6b7280', lineHeight: 18 },
});
