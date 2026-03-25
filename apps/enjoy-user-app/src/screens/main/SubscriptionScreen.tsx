import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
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

export default function SubscriptionScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);

  // Mock data for development
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // In production, fetch from API
      // const plansResponse = await fetch('/api/subscriptions/plans');
      // const subscriptionResponse = await fetch(`/api/subscriptions/user/${user?.id}`);

      // Mock data
      const mockPlans: SubscriptionPlan[] = [
        {
          id: 1,
          name: 'Basic',
          description: 'Perfect for occasional riders',
          price: 199,
          durationDays: 30,
          ridesIncluded: 0,
          discountPercent: 5,
          features: [
            '5% discount on all rides',
            'Priority customer support',
            'Early access to new features',
          ],
          priorityBooking: false,
        },
        {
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
        {
          id: 3,
          name: 'Premium',
          description: 'Ultimate benefits for power users',
          price: 999,
          durationDays: 30,
          ridesIncluded: 15,
          discountPercent: 15,
          features: [
            '15% discount on all rides',
            '15 free rides per month',
            'Priority booking',
            'Priority customer support',
            'No surge pricing up to 2x',
            'Free ride cancellation',
            'Exclusive member-only offers',
            'Early access to new features',
          ],
          priorityBooking: true,
        },
      ];

      setPlans(mockPlans);
      // setCurrentSubscription(null); // Set to actual subscription if exists
    } catch (error) {
      Alert.alert('Error', 'Failed to load subscription plans');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    if (currentSubscription) {
      Alert.alert(
        'Active Subscription',
        'You already have an active subscription. Please wait for it to expire or cancel it first.'
      );
      return;
    }

    Alert.alert(
      'Subscribe to ' + plan.name,
      `Subscribe to ${plan.name} plan for Rs.${plan.price}/month?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Subscribe',
          onPress: async () => {
            setSubscribing(true);
            try {
              // In production, call API
              // await fetch('/api/subscriptions/subscribe', { ... });

              Alert.alert(
                'Success!',
                `You have successfully subscribed to the ${plan.name} plan!`,
                [
                  {
                    text: 'View Details',
                    onPress: () => navigation.navigate('SubscriptionDetails'),
                  },
                ]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to subscribe. Please try again.');
            } finally {
              setSubscribing(false);
            }
          },
        },
      ]
    );
  };

  const getPlanBadgeColor = (planName: string) => {
    switch (planName) {
      case 'Basic':
        return '#6b7280';
      case 'Plus':
        return '#2563eb';
      case 'Premium':
        return '#7c3aed';
      default:
        return '#6b7280';
    }
  };

  const getPlanBgColor = (planName: string) => {
    switch (planName) {
      case 'Basic':
        return '#f9fafb';
      case 'Plus':
        return '#eff6ff';
      case 'Premium':
        return '#f5f3ff';
      default:
        return '#f9fafb';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading plans...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Current Subscription Banner */}
      {currentSubscription && (
        <TouchableOpacity
          style={styles.currentSubBanner}
          onPress={() => navigation.navigate('SubscriptionDetails')}
        >
          <View style={styles.currentSubContent}>
            <Text style={styles.currentSubLabel}>Current Plan</Text>
            <Text style={styles.currentSubPlan}>{currentSubscription.plan.name}</Text>
            <Text style={styles.currentSubExpiry}>
              Expires on {new Date(currentSubscription.endDate).toLocaleDateString()}
            </Text>
          </View>
          <Text style={styles.currentSubArrow}>View Details</Text>
        </TouchableOpacity>
      )}

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Choose Your Plan</Text>
        <Text style={styles.subtitle}>
          Unlock exclusive benefits and save more on every ride
        </Text>
      </View>

      {/* Plans */}
      {plans.map((plan, index) => (
        <View
          key={plan.id}
          style={[
            styles.planCard,
            { backgroundColor: getPlanBgColor(plan.name) },
            plan.name === 'Premium' && styles.premiumCard,
          ]}
        >
          {plan.name === 'Premium' && (
            <View style={styles.popularBadge}>
              <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
            </View>
          )}

          <View style={styles.planHeader}>
            <View
              style={[
                styles.planBadge,
                { backgroundColor: getPlanBadgeColor(plan.name) },
              ]}
            >
              <Text style={styles.planBadgeText}>{plan.name}</Text>
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.currency}>Rs.</Text>
              <Text style={styles.price}>{plan.price}</Text>
              <Text style={styles.duration}>/month</Text>
            </View>
          </View>

          <Text style={styles.planDescription}>{plan.description}</Text>

          {/* Key Benefits */}
          <View style={styles.keyBenefits}>
            {plan.discountPercent > 0 && (
              <View style={styles.benefitItem}>
                <Text style={styles.benefitIcon}>%</Text>
                <Text style={styles.benefitText}>
                  {plan.discountPercent}% off all rides
                </Text>
              </View>
            )}
            {plan.ridesIncluded > 0 && (
              <View style={styles.benefitItem}>
                <Text style={styles.benefitIcon}>*</Text>
                <Text style={styles.benefitText}>
                  {plan.ridesIncluded} free rides/month
                </Text>
              </View>
            )}
            {plan.priorityBooking && (
              <View style={styles.benefitItem}>
                <Text style={styles.benefitIcon}>!</Text>
                <Text style={styles.benefitText}>Priority booking</Text>
              </View>
            )}
          </View>

          {/* Features */}
          <View style={styles.featuresContainer}>
            <Text style={styles.featuresTitle}>All Benefits:</Text>
            {plan.features.map((feature, idx) => (
              <View key={idx} style={styles.featureItem}>
                <Text style={styles.featureCheck}>+</Text>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          {/* Subscribe Button */}
          <TouchableOpacity
            style={[
              styles.subscribeButton,
              { backgroundColor: getPlanBadgeColor(plan.name) },
              currentSubscription?.plan.id === plan.id && styles.currentPlanButton,
            ]}
            onPress={() => handleSubscribe(plan)}
            disabled={subscribing || currentSubscription?.plan.id === plan.id}
          >
            {subscribing ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.subscribeButtonText}>
                {currentSubscription?.plan.id === plan.id
                  ? 'Current Plan'
                  : 'Subscribe Now'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      ))}

      {/* Terms */}
      <Text style={styles.terms}>
        By subscribing, you agree to our Terms of Service and Privacy Policy.
        Subscription auto-renews unless cancelled.
      </Text>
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
  currentSubBanner: {
    backgroundColor: '#2563eb',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currentSubContent: {},
  currentSubLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  currentSubPlan: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 2,
  },
  currentSubExpiry: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  currentSubArrow: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  header: {
    padding: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  planCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  premiumCard: {
    borderWidth: 2,
    borderColor: '#7c3aed',
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: '#7c3aed',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  planBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  planBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currency: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  price: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
  },
  duration: {
    fontSize: 14,
    color: '#6b7280',
  },
  planDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  keyBenefits: {
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  benefitIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10b981',
    marginRight: 10,
    width: 20,
    textAlign: 'center',
  },
  benefitText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  featuresContainer: {
    marginBottom: 16,
  },
  featuresTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  featureCheck: {
    fontSize: 14,
    color: '#10b981',
    marginRight: 8,
    fontWeight: 'bold',
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  subscribeButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  currentPlanButton: {
    opacity: 0.6,
  },
  subscribeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  terms: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    paddingHorizontal: 32,
    paddingVertical: 24,
    lineHeight: 18,
  },
});
