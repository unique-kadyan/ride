import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';

interface SubscriptionPlan {
  id: number;
  name: string;
  description: string;
  price: number;
  durationDays: number;
  ridesIncluded: number;
  discountPercent: number;
  features: string[];
  priorityBooking: boolean;
}

interface UserSubscription {
  id: number;
  plan: SubscriptionPlan;
  startDate: string;
  endDate: string;
  status: string;
  ridesUsed: number;
  ridesRemaining: number | null;
  autoRenew: boolean;
}

export default function SubscriptionDetailsScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [autoRenew, setAutoRenew] = useState(false);

  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    setLoading(true);
    try {
      // In production, fetch from API
      // const response = await fetch(`/api/subscriptions/user/${user?.id}`);

      // Mock data
      const mockSubscription: UserSubscription = {
        id: 1,
        plan: {
          id: 2,
          name: 'Plus',
          description: 'Great value for regular commuters',
          price: 499,
          durationDays: 30,
          ridesIncluded: 5,
          discountPercent: 10,
          features: [
            '10% discount on all rides',
            '5 free rides per month',
            'Priority customer support',
            'No surge pricing up to 1.5x',
            'Early access to new features',
          ],
          priorityBooking: false,
        },
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'ACTIVE',
        ridesUsed: 2,
        ridesRemaining: 3,
        autoRenew: true,
      };

      setSubscription(mockSubscription);
      setAutoRenew(mockSubscription.autoRenew);
    } catch (error) {
      Alert.alert('Error', 'Failed to load subscription details');
    } finally {
      setLoading(false);
    }
  };

  const handleAutoRenewToggle = async (value: boolean) => {
    try {
      // In production, call API
      // await fetch('/api/subscriptions/auto-renew', { ... });

      setAutoRenew(value);
      Alert.alert(
        'Auto-Renew Updated',
        value
          ? 'Your subscription will automatically renew when it expires.'
          : 'Your subscription will not auto-renew.'
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to update auto-renew setting');
      setAutoRenew(!value);
    }
  };

  const handleCancelSubscription = () => {
    Alert.alert(
      'Cancel Subscription',
      'Are you sure you want to cancel your subscription? You will lose all benefits at the end of your billing period.',
      [
        { text: 'Keep Subscription', style: 'cancel' },
        {
          text: 'Cancel Subscription',
          style: 'destructive',
          onPress: async () => {
            try {
              // In production, call API
              // await fetch('/api/subscriptions/cancel', { ... });

              Alert.alert(
                'Subscription Cancelled',
                'Your subscription has been cancelled. You can continue using benefits until the end of your billing period.'
              );
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel subscription');
            }
          },
        },
      ]
    );
  };

  const getDaysRemaining = () => {
    if (!subscription) return 0;
    const end = new Date(subscription.endDate);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading subscription...</Text>
      </View>
    );
  }

  if (!subscription) {
    return (
      <View style={styles.noSubContainer}>
        <Text style={styles.noSubIcon}>!</Text>
        <Text style={styles.noSubTitle}>No Active Subscription</Text>
        <Text style={styles.noSubText}>
          You don&apos;t have an active subscription. Subscribe to a plan to unlock exclusive benefits!
        </Text>
        <TouchableOpacity
          style={styles.exploreButton}
          onPress={() => navigation.navigate('Subscription')}
        >
          <Text style={styles.exploreButtonText}>Explore Plans</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const daysRemaining = getDaysRemaining();

  return (
    <ScrollView style={styles.container}>
      {/* Plan Header */}
      <View style={styles.planHeader}>
        <View style={styles.planBadge}>
          <Text style={styles.planBadgeText}>{subscription.plan.name}</Text>
        </View>
        <View style={styles.statusBadge}>
          <Text style={styles.statusBadgeText}>{subscription.status}</Text>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{daysRemaining}</Text>
          <Text style={styles.statLabel}>Days Left</Text>
        </View>
        <View style={styles.statDivider} />
        {subscription.ridesRemaining !== null && (
          <>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{subscription.ridesRemaining}</Text>
              <Text style={styles.statLabel}>Free Rides</Text>
            </View>
            <View style={styles.statDivider} />
          </>
        )}
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{subscription.plan.discountPercent}%</Text>
          <Text style={styles.statLabel}>Discount</Text>
        </View>
      </View>

      {/* Rides Progress */}
      {subscription.plan.ridesIncluded > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Free Rides Used</Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${
                      (subscription.ridesUsed / subscription.plan.ridesIncluded) * 100
                    }%`,
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {subscription.ridesUsed} / {subscription.plan.ridesIncluded} rides used
            </Text>
          </View>
        </View>
      )}

      {/* Subscription Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subscription Details</Text>
        <View style={styles.detailCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Plan</Text>
            <Text style={styles.detailValue}>{subscription.plan.name}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Price</Text>
            <Text style={styles.detailValue}>Rs.{subscription.plan.price}/month</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Started On</Text>
            <Text style={styles.detailValue}>{formatDate(subscription.startDate)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Expires On</Text>
            <Text style={styles.detailValue}>{formatDate(subscription.endDate)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Auto-Renew</Text>
            <Switch
              value={autoRenew}
              onValueChange={handleAutoRenewToggle}
              trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
              thumbColor={autoRenew ? '#2563eb' : '#f4f4f5'}
            />
          </View>
        </View>
      </View>

      {/* Benefits */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Benefits</Text>
        <View style={styles.benefitsCard}>
          {subscription.plan.features.map((feature, index) => (
            <View key={index} style={styles.benefitItem}>
              <Text style={styles.benefitCheck}>+</Text>
              <Text style={styles.benefitText}>{feature}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Upgrade Button */}
      <TouchableOpacity
        style={styles.upgradeButton}
        onPress={() => navigation.navigate('Subscription')}
      >
        <Text style={styles.upgradeButtonText}>View Other Plans</Text>
      </TouchableOpacity>

      {/* Cancel Button */}
      <TouchableOpacity style={styles.cancelButton} onPress={handleCancelSubscription}>
        <Text style={styles.cancelButtonText}>Cancel Subscription</Text>
      </TouchableOpacity>

      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  noSubContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#f9fafb',
  },
  noSubIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  noSubTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  noSubText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  exploreButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  exploreButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  planHeader: {
    backgroundColor: '#2563eb',
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  planBadgeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  statusBadge: {
    backgroundColor: '#10b981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  statsContainer: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e5e7eb',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  progressContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2563eb',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },
  detailCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  detailLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  benefitsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  benefitCheck: {
    fontSize: 16,
    color: '#10b981',
    marginRight: 12,
    fontWeight: 'bold',
  },
  benefitText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  upgradeButton: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2563eb',
    marginBottom: 12,
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563eb',
  },
  cancelButton: {
    marginHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    color: '#ef4444',
  },
  bottomSpacing: {
    height: 32,
  },
});
