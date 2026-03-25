import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  RefreshControl,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import apiClient from '../../../shared/services/apiClient';

interface TierProgress {
  nextTier: string | null;
  pointsToNextTier: number;
  progressPercentage: number;
}

interface TierBenefit {
  name: string;
  description: string;
  available: boolean;
}

interface LoyaltyStatus {
  userId: number;
  points: number;
  lifetimePoints: number;
  tier: string;
  tierDisplayName: string;
  tierExpiresAt: string | null;
  tierProgress: TierProgress | null;
  benefits: TierBenefit[];
}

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
  imageUrl: string | null;
  canRedeem: boolean;
}

interface PointsTransaction {
  id: number;
  type: string;
  points: number;
  rideId: number | null;
  description: string;
  createdAt: string;
}

const TIER_COLORS: Record<string, { primary: string; secondary: string; text: string }> = {
  BRONZE: { primary: '#CD7F32', secondary: '#E8C496', text: '#5D3A1A' },
  SILVER: { primary: '#C0C0C0', secondary: '#E8E8E8', text: '#4A4A4A' },
  GOLD: { primary: '#FFD700', secondary: '#FFF4CC', text: '#806600' },
  PLATINUM: { primary: '#E5E4E2', secondary: '#F5F5F5', text: '#2C2C2C' },
};

export default function LoyaltyScreen() {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loyaltyStatus, setLoyaltyStatus] = useState<LoyaltyStatus | null>(null);
  const [rewards, setRewards] = useState<LoyaltyReward[]>([]);
  const [transactions, setTransactions] = useState<PointsTransaction[]>([]);
  const [activeTab, setActiveTab] = useState<'rewards' | 'history'>('rewards');

  const pointsAnimation = useRef(new Animated.Value(0)).current;
  const progressAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (loyaltyStatus) {
      // Animate points counter
      Animated.timing(pointsAnimation, {
        toValue: loyaltyStatus.points,
        duration: 1500,
        useNativeDriver: false,
      }).start();

      // Animate progress bar
      if (loyaltyStatus.tierProgress) {
        Animated.timing(progressAnimation, {
          toValue: loyaltyStatus.tierProgress.progressPercentage,
          duration: 1000,
          useNativeDriver: false,
        }).start();
      }
    }
  }, [loyaltyStatus]);

  const loadData = async () => {
    try {
      setLoading(true);
      const userId = user?.id || 1;

      const [statusRes, rewardsRes, historyRes] = await Promise.all([
        apiClient.request({ method: 'GET', url: `/loyalty/${userId}` }),
        apiClient.request({ method: 'GET', url: `/loyalty/rewards?userId=${userId}` }),
        apiClient.request({ method: 'GET', url: `/loyalty/${userId}/points?page=0&size=10` }),
      ]);

      setLoyaltyStatus(statusRes.data as LoyaltyStatus);
      setRewards(rewardsRes.data as LoyaltyReward[]);
      setTransactions((historyRes.data as { content: PointsTransaction[] }).content || []);
    } catch (error) {
      console.log('Error loading loyalty data:', error);
      // Set mock data for development
      setLoyaltyStatus({
        userId: user?.id || 1,
        points: 750,
        lifetimePoints: 2150,
        tier: 'GOLD',
        tierDisplayName: 'Gold',
        tierExpiresAt: null,
        tierProgress: {
          nextTier: 'PLATINUM',
          pointsToNextTier: 2850,
          progressPercentage: 42,
        },
        benefits: [
          { name: 'Bonus Points', description: '10% extra points on every ride', available: true },
          { name: 'Priority Support', description: 'Get faster response times', available: true },
          { name: 'Dedicated Support', description: 'Personal support representative', available: false },
          { name: 'Exclusive Rewards', description: 'Access to tier-exclusive rewards', available: true },
        ],
      });
      setRewards([
        { id: 1, name: 'Rs 20 Off', description: 'Get Rs 20 off on your next ride', pointsCost: 100, discountType: 'FLAT', discountValue: 20, maxDiscountValue: null, validDays: 30, minimumTier: null, imageUrl: null, canRedeem: true },
        { id: 2, name: 'Rs 50 Off', description: 'Get Rs 50 off on your next ride', pointsCost: 250, discountType: 'FLAT', discountValue: 50, maxDiscountValue: null, validDays: 30, minimumTier: null, imageUrl: null, canRedeem: true },
        { id: 3, name: 'Free Ride', description: 'Free ride up to Rs 200', pointsCost: 500, discountType: 'FREE_RIDE', discountValue: 100, maxDiscountValue: 200, validDays: 15, minimumTier: 'SILVER', imageUrl: null, canRedeem: true },
        { id: 4, name: 'Airport Transfer', description: '25% off on airport transfers', pointsCost: 1000, discountType: 'PERCENTAGE', discountValue: 25, maxDiscountValue: 500, validDays: 60, minimumTier: 'GOLD', imageUrl: null, canRedeem: false },
      ]);
      setTransactions([
        { id: 1, type: 'EARNED', points: 45, rideId: 123, description: 'Earned 45 points for ride', createdAt: new Date().toISOString() },
        { id: 2, type: 'REDEEMED', points: -100, rideId: null, description: 'Redeemed for Rs 20 Off', createdAt: new Date(Date.now() - 86400000).toISOString() },
        { id: 3, type: 'EARNED', points: 32, rideId: 122, description: 'Earned 32 points for ride', createdAt: new Date(Date.now() - 172800000).toISOString() },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleRewardPress = (reward: LoyaltyReward) => {
    (navigation as any).navigate('RedeemReward', { reward, currentPoints: loyaltyStatus?.points || 0 });
  };

  const getTierColor = (tier: string) => TIER_COLORS[tier] || TIER_COLORS.BRONZE;

  const animatedPoints = pointsAnimation.interpolate({
    inputRange: [0, loyaltyStatus?.points || 1],
    outputRange: [0, loyaltyStatus?.points || 0],
  });

  const animatedProgress = progressAnimation.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const tierColors = loyaltyStatus ? getTierColor(loyaltyStatus.tier) : TIER_COLORS.BRONZE;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Points Card */}
      <View style={[styles.pointsCard, { backgroundColor: tierColors.primary }]}>
        <View style={styles.tierBadge}>
          <Text style={[styles.tierText, { color: tierColors.text }]}>
            {loyaltyStatus?.tierDisplayName || 'Bronze'}
          </Text>
        </View>
        <Text style={styles.pointsLabel}>Available Points</Text>
        <Animated.Text style={styles.pointsValue}>
          {animatedPoints.interpolate({
            inputRange: [0, loyaltyStatus?.points || 1],
            outputRange: ['0', String(loyaltyStatus?.points || 0)],
          })}
        </Animated.Text>
        <Text style={styles.lifetimePoints}>
          Lifetime: {loyaltyStatus?.lifetimePoints?.toLocaleString() || 0} points
        </Text>

        {/* Progress to Next Tier */}
        {loyaltyStatus?.tierProgress && loyaltyStatus.tierProgress.nextTier && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <Animated.View
                style={[
                  styles.progressFill,
                  { width: animatedProgress, backgroundColor: tierColors.text },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {loyaltyStatus.tierProgress.pointsToNextTier} points to {loyaltyStatus.tierProgress.nextTier}
            </Text>
          </View>
        )}

        {/* Buy Points Button */}
        <TouchableOpacity
          style={styles.buyPointsButton}
          onPress={() => (navigation as any).navigate('BuyPoints')}
        >
          <Text style={styles.buyPointsText}>Buy Points</Text>
        </TouchableOpacity>
      </View>

      {/* Pool Sharing Bonus Info */}
      <View style={styles.poolSharingInfoCard}>
        <View style={styles.poolSharingInfoRow}>
          <Text style={styles.poolSharingInfoIcon}>2x</Text>
          <View style={styles.poolSharingInfoContent}>
            <Text style={styles.poolSharingInfoTitle}>Pool Ride Bonus</Text>
            <Text style={styles.poolSharingInfoText}>
              Earn 2x points on shared rides. Share your cab and get 50 bonus points per co-passenger!
            </Text>
          </View>
        </View>
      </View>

      {/* Tier Benefits */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Benefits</Text>
        <View style={styles.benefitsGrid}>
          {loyaltyStatus?.benefits.map((benefit, index) => (
            <View
              key={index}
              style={[
                styles.benefitCard,
                !benefit.available && styles.benefitCardDisabled,
              ]}
            >
              <Text style={styles.benefitIcon}>
                {benefit.available ? (index === 0 ? '+' : index === 1 ? '!' : index === 2 ? '@' : '*') : '-'}
              </Text>
              <Text style={[styles.benefitName, !benefit.available && styles.benefitTextDisabled]}>
                {benefit.name}
              </Text>
              <Text style={[styles.benefitDescription, !benefit.available && styles.benefitTextDisabled]}>
                {benefit.description}
              </Text>
              {!benefit.available && (
                <Text style={styles.lockedText}>Unlock at higher tier</Text>
              )}
            </View>
          ))}
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'rewards' && styles.activeTab]}
          onPress={() => setActiveTab('rewards')}
        >
          <Text style={[styles.tabText, activeTab === 'rewards' && styles.activeTabText]}>
            Rewards
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'history' && styles.activeTab]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
            Points History
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content based on active tab */}
      {activeTab === 'rewards' ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available Rewards</Text>
          <View style={styles.rewardsGrid}>
            {rewards.map((reward) => (
              <TouchableOpacity
                key={reward.id}
                style={[styles.rewardCard, !reward.canRedeem && styles.rewardCardDisabled]}
                onPress={() => handleRewardPress(reward)}
                disabled={!reward.canRedeem}
              >
                <View style={styles.rewardHeader}>
                  <Text style={styles.rewardPoints}>{reward.pointsCost}</Text>
                  <Text style={styles.rewardPointsLabel}>pts</Text>
                </View>
                <Text style={styles.rewardName}>{reward.name}</Text>
                <Text style={styles.rewardDescription} numberOfLines={2}>
                  {reward.description}
                </Text>
                {reward.minimumTier && (
                  <Text style={styles.tierRequirement}>{reward.minimumTier}+ only</Text>
                )}
                {!reward.canRedeem && (
                  <View style={styles.insufficientBadge}>
                    <Text style={styles.insufficientText}>
                      Need {reward.pointsCost - (loyaltyStatus?.points || 0)} more
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {transactions.map((transaction) => {
            const isPoolBonus = transaction.type === 'POOL_RIDE_BONUS' || transaction.type === 'POOL_CREATOR_BONUS';
            const isPoolRide = transaction.description?.includes('pool bonus') || isPoolBonus;
            return (
              <View key={transaction.id} style={[styles.transactionItem, isPoolRide && styles.transactionItemPool]}>
                <View style={[styles.transactionIcon, isPoolBonus && styles.transactionIconPool]}>
                  <Text style={[styles.transactionIconText, isPoolBonus && styles.transactionIconTextPool]}>
                    {isPoolBonus ? '2x' : transaction.type === 'EARNED' || transaction.type === 'PURCHASED' ? '+' : transaction.type === 'PAYMENT' ? '$' : '-'}
                  </Text>
                </View>
                <View style={styles.transactionDetails}>
                  <View style={styles.transactionTitleRow}>
                    <Text style={styles.transactionDescription}>{transaction.description}</Text>
                    {isPoolRide && (
                      <View style={styles.poolBonusBadge}>
                        <Text style={styles.poolBonusBadgeText}>POOL</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.transactionDate}>
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.transactionPoints,
                    transaction.points > 0 ? styles.pointsPositive : styles.pointsNegative,
                  ]}
                >
                  {transaction.points > 0 ? '+' : ''}{transaction.points}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      <View style={styles.bottomPadding} />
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
  },
  pointsCard: {
    margin: 16,
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  tierBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  tierText: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  pointsLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  pointsValue: {
    fontSize: 56,
    fontWeight: '800',
    color: '#fff',
  },
  lifetimePoints: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 8,
  },
  progressContainer: {
    width: '100%',
    marginTop: 20,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginTop: 8,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  benefitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  benefitCard: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    margin: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  benefitCardDisabled: {
    backgroundColor: '#f3f4f6',
  },
  benefitIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  benefitName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  benefitDescription: {
    fontSize: 12,
    color: '#6b7280',
  },
  benefitTextDisabled: {
    color: '#9ca3af',
  },
  lockedText: {
    fontSize: 10,
    color: '#9ca3af',
    marginTop: 4,
    fontStyle: 'italic',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 24,
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  activeTabText: {
    color: '#2563eb',
  },
  rewardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  rewardCard: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    margin: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  rewardCardDisabled: {
    opacity: 0.7,
  },
  rewardHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  rewardPoints: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2563eb',
  },
  rewardPointsLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 2,
  },
  rewardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  rewardDescription: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 16,
  },
  tierRequirement: {
    fontSize: 10,
    color: '#f59e0b',
    fontWeight: '600',
    marginTop: 8,
    textTransform: 'uppercase',
  },
  insufficientBadge: {
    backgroundColor: '#fef2f2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 8,
  },
  insufficientText: {
    fontSize: 10,
    color: '#ef4444',
    fontWeight: '600',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  transactionItemPool: {
    backgroundColor: '#f5f3ff',
    borderLeftWidth: 3,
    borderLeftColor: '#7c3aed',
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  transactionIconPool: {
    backgroundColor: '#7c3aed',
  },
  transactionIconText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#374151',
  },
  transactionIconTextPool: {
    color: '#fff',
    fontSize: 12,
  },
  transactionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  poolBonusBadge: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 6,
  },
  poolBonusBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '700',
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  transactionDate: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  transactionPoints: {
    fontSize: 16,
    fontWeight: '700',
  },
  pointsPositive: {
    color: '#10b981',
  },
  pointsNegative: {
    color: '#ef4444',
  },
  buyPointsButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  buyPointsText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  poolSharingInfoCard: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
    backgroundColor: '#f5f3ff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#ddd6fe',
  },
  poolSharingInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  poolSharingInfoIcon: {
    fontSize: 20,
    fontWeight: '800',
    color: '#7c3aed',
    backgroundColor: '#ede9fe',
    width: 44,
    height: 44,
    borderRadius: 22,
    textAlign: 'center',
    lineHeight: 44,
    marginRight: 12,
    overflow: 'hidden',
  },
  poolSharingInfoContent: {
    flex: 1,
  },
  poolSharingInfoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#5b21b6',
    marginBottom: 2,
  },
  poolSharingInfoText: {
    fontSize: 12,
    color: '#6d28d9',
    lineHeight: 16,
  },
  bottomPadding: {
    height: 32,
  },
});
