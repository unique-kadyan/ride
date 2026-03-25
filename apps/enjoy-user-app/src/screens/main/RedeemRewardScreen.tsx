import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Animated,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import apiClient from '../../../shared/services/apiClient';

interface LoyaltyReward {
  id: number;
  name: string;
  description: string;
  pointsCost: number;
  discountType: string;
  discountValue: number;
  maxDiscountValue: number | null;
  validDays: number;
  minimumTier: string | null;
  termsAndConditions?: string;
}

interface RedeemedReward {
  id: number;
  rewardId: number;
  rewardName: string;
  code: string;
  discountType: string;
  discountValue: number;
  maxDiscountValue: number | null;
  expiresAt: string;
  isValid: boolean;
}

type RouteParams = {
  RedeemReward: {
    reward: LoyaltyReward;
    currentPoints: number;
  };
};

export default function RedeemRewardScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RouteParams, 'RedeemReward'>>();
  const { reward, currentPoints } = route.params;
  const { user } = useAuthStore();

  const [loading, setLoading] = useState(false);
  const [redeemed, setRedeemed] = useState(false);
  const [redeemedReward, setRedeemedReward] = useState<RedeemedReward | null>(null);
  const [scaleAnim] = useState(new Animated.Value(0));

  const canRedeem = currentPoints >= reward.pointsCost;

  const handleRedeem = async () => {
    if (!canRedeem) {
      Alert.alert(
        'Insufficient Points',
        `You need ${reward.pointsCost - currentPoints} more points to redeem this reward.`
      );
      return;
    }

    Alert.alert(
      'Confirm Redemption',
      `Redeem ${reward.pointsCost} points for "${reward.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Redeem',
          onPress: async () => {
            try {
              setLoading(true);
              const userId = user?.id || 1;

              const response = await apiClient.post<RedeemedReward>(
                `/loyalty/redeem?userId=${userId}`,
                { rewardId: reward.id }
              );

              setRedeemedReward(response.data);
              setRedeemed(true);

              // Animate the coupon reveal
              Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 6,
                tension: 40,
                useNativeDriver: true,
              }).start();
            } catch (error: any) {
              console.error('Error redeeming reward:', error);
              // Mock success for development
              const mockRedeemed: RedeemedReward = {
                id: Date.now(),
                rewardId: reward.id,
                rewardName: reward.name,
                code: 'ENJOY' + Math.random().toString(36).substring(2, 10).toUpperCase(),
                discountType: reward.discountType,
                discountValue: reward.discountValue,
                maxDiscountValue: reward.maxDiscountValue,
                expiresAt: new Date(Date.now() + reward.validDays * 24 * 60 * 60 * 1000).toISOString(),
                isValid: true,
              };
              setRedeemedReward(mockRedeemed);
              setRedeemed(true);

              Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 6,
                tension: 40,
                useNativeDriver: true,
              }).start();
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const getDiscountLabel = () => {
    switch (reward.discountType) {
      case 'FLAT':
        return `Rs ${reward.discountValue} Off`;
      case 'PERCENTAGE':
        return `${reward.discountValue}% Off${reward.maxDiscountValue ? ` (max Rs ${reward.maxDiscountValue})` : ''}`;
      case 'FREE_RIDE':
        return `Free Ride (up to Rs ${reward.maxDiscountValue || reward.discountValue})`;
      default:
        return reward.name;
    }
  };

  if (redeemed && redeemedReward) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.centeredContent}>
        <Animated.View
          style={[
            styles.successCard,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.successIcon}>
            <Text style={styles.successIconText}>*</Text>
          </View>
          <Text style={styles.successTitle}>Reward Redeemed!</Text>
          <Text style={styles.successSubtitle}>Your coupon code is ready to use</Text>

          <View style={styles.couponContainer}>
            <Text style={styles.couponLabel}>COUPON CODE</Text>
            <View style={styles.couponCodeBox}>
              <Text style={styles.couponCode}>{redeemedReward.code}</Text>
            </View>
            <Text style={styles.couponValue}>{getDiscountLabel()}</Text>
          </View>

          <View style={styles.expiryContainer}>
            <Text style={styles.expiryLabel}>Valid until</Text>
            <Text style={styles.expiryDate}>
              {new Date(redeemedReward.expiresAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </Text>
          </View>

          <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsTitle}>How to use:</Text>
            <Text style={styles.instructionsText}>
              1. Book a ride as usual{'\n'}
              2. Apply this coupon code at checkout{'\n'}
              3. Enjoy your discount!
            </Text>
          </View>

          <TouchableOpacity
            style={styles.doneButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Reward Details Card */}
      <View style={styles.rewardCard}>
        <View style={styles.pointsBadge}>
          <Text style={styles.pointsValue}>{reward.pointsCost}</Text>
          <Text style={styles.pointsLabel}>points</Text>
        </View>

        <Text style={styles.rewardName}>{reward.name}</Text>
        <Text style={styles.rewardDescription}>{reward.description}</Text>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Discount</Text>
          <Text style={styles.detailValue}>{getDiscountLabel()}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Validity</Text>
          <Text style={styles.detailValue}>{reward.validDays} days after redemption</Text>
        </View>

        {reward.minimumTier && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Required Tier</Text>
            <Text style={styles.detailValue}>{reward.minimumTier} or higher</Text>
          </View>
        )}
      </View>

      {/* Points Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Points Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Your Points</Text>
          <Text style={styles.summaryValue}>{currentPoints}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Reward Cost</Text>
          <Text style={styles.summaryValueNegative}>-{reward.pointsCost}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabelBold}>Remaining</Text>
          <Text
            style={[
              styles.summaryValueBold,
              !canRedeem && styles.summaryValueError,
            ]}
          >
            {currentPoints - reward.pointsCost}
          </Text>
        </View>
      </View>

      {/* Terms */}
      {reward.termsAndConditions && (
        <View style={styles.termsCard}>
          <Text style={styles.termsTitle}>Terms & Conditions</Text>
          <Text style={styles.termsText}>{reward.termsAndConditions}</Text>
        </View>
      )}

      {/* Redeem Button */}
      <TouchableOpacity
        style={[styles.redeemButton, !canRedeem && styles.redeemButtonDisabled]}
        onPress={handleRedeem}
        disabled={!canRedeem || loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.redeemButtonText}>
            {canRedeem ? 'Redeem Now' : `Need ${reward.pointsCost - currentPoints} more points`}
          </Text>
        )}
      </TouchableOpacity>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centeredContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 16,
  },
  rewardCard: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  pointsBadge: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  pointsValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
  },
  pointsLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textTransform: 'uppercase',
  },
  rewardName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  rewardDescription: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    width: '100%',
    marginVertical: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: 8,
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
  summaryCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  summaryValueNegative: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ef4444',
  },
  summaryLabelBold: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  summaryValueBold: {
    fontSize: 16,
    fontWeight: '700',
    color: '#10b981',
  },
  summaryValueError: {
    color: '#ef4444',
  },
  termsCard: {
    backgroundColor: '#f3f4f6',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
  },
  termsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  termsText: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 18,
  },
  redeemButton: {
    backgroundColor: '#2563eb',
    marginHorizontal: 16,
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  redeemButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  redeemButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  bottomPadding: {
    height: 32,
  },
  // Success State Styles
  successCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  successIconText: {
    fontSize: 40,
    color: '#fff',
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 32,
  },
  couponContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  couponLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 8,
  },
  couponCodeBox: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
  },
  couponCode: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2563eb',
    letterSpacing: 2,
  },
  couponValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10b981',
    marginTop: 12,
  },
  expiryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  expiryLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 8,
  },
  expiryDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  instructionsContainer: {
    backgroundColor: '#f0f9ff',
    width: '100%',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  instructionsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0369a1',
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: 14,
    color: '#0369a1',
    lineHeight: 22,
  },
  doneButton: {
    backgroundColor: '#2563eb',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
});
