import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Incentive {
  id: number;
  type: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  progressPercentage: number;
  bonusAmount: number;
  startDate: string;
  endDate: string;
  status: 'ACTIVE' | 'COMPLETED' | 'CLAIMED' | 'EXPIRED';
  daysRemaining: number;
}

type TabType = 'active' | 'completed' | 'available';

export default function IncentivesScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('active');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<number | null>(null);

  // Mock data - replace with API calls
  const [activeIncentives, setActiveIncentives] = useState<Incentive[]>([
    {
      id: 1,
      type: 'RIDES_COUNT',
      title: 'Complete 20 Rides',
      description: 'Complete 20 rides this week to earn a bonus',
      targetValue: 20,
      currentValue: 14,
      progressPercentage: 70,
      bonusAmount: 500,
      startDate: '2024-01-15',
      endDate: '2024-01-21',
      status: 'ACTIVE',
      daysRemaining: 3,
    },
    {
      id: 2,
      type: 'PEAK_HOURS',
      title: 'Peak Hour Champion',
      description: 'Complete 10 rides during peak hours (8-10 AM, 6-8 PM)',
      targetValue: 10,
      currentValue: 6,
      progressPercentage: 60,
      bonusAmount: 300,
      startDate: '2024-01-15',
      endDate: '2024-01-21',
      status: 'ACTIVE',
      daysRemaining: 3,
    },
    {
      id: 3,
      type: 'STREAK',
      title: '5-Ride Streak',
      description: 'Complete 5 consecutive rides without rejection',
      targetValue: 5,
      currentValue: 3,
      progressPercentage: 60,
      bonusAmount: 150,
      startDate: '2024-01-18',
      endDate: '2024-01-18',
      status: 'ACTIVE',
      daysRemaining: 0,
    },
  ]);

  const [completedIncentives, setCompletedIncentives] = useState<Incentive[]>([
    {
      id: 4,
      type: 'WEEKLY_TARGET',
      title: 'Weekly Star',
      description: 'Complete 50 rides in a week',
      targetValue: 50,
      currentValue: 50,
      progressPercentage: 100,
      bonusAmount: 1000,
      startDate: '2024-01-08',
      endDate: '2024-01-14',
      status: 'COMPLETED',
      daysRemaining: 0,
    },
    {
      id: 5,
      type: 'RATING_BONUS',
      title: 'High Rated Driver',
      description: 'Maintain 4.8+ rating for 7 days',
      targetValue: 7,
      currentValue: 7,
      progressPercentage: 100,
      bonusAmount: 250,
      startDate: '2024-01-08',
      endDate: '2024-01-14',
      status: 'CLAIMED',
      daysRemaining: 0,
    },
  ]);

  const [availableChallenges, setAvailableChallenges] = useState<Incentive[]>([
    {
      id: 6,
      type: 'EARNINGS_TARGET',
      title: 'Earnings Goal',
      description: 'Earn Rs. 5000 in a single day',
      targetValue: 5000,
      currentValue: 0,
      progressPercentage: 0,
      bonusAmount: 400,
      startDate: '',
      endDate: '',
      status: 'ACTIVE',
      daysRemaining: 0,
    },
    {
      id: 7,
      type: 'REFERRAL',
      title: 'Refer a Friend',
      description: 'Refer a new driver who completes 10 rides',
      targetValue: 1,
      currentValue: 0,
      progressPercentage: 0,
      bonusAmount: 2000,
      startDate: '',
      endDate: '',
      status: 'ACTIVE',
      daysRemaining: 0,
    },
  ]);

  useEffect(() => {
    fetchIncentives();
  }, []);

  const fetchIncentives = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API calls
      // const activeResponse = await api.get('/api/drivers/{driverId}/earnings/incentives');
      // const completedResponse = await api.get('/api/drivers/{driverId}/earnings/incentives/completed');
      // setActiveIncentives(activeResponse.data);
      // setCompletedIncentives(completedResponse.data);
    } catch (error) {
      console.error('Failed to fetch incentives:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchIncentives();
    setRefreshing(false);
  }, []);

  const handleClaimIncentive = async (incentiveId: number) => {
    setClaimingId(incentiveId);
    try {
      // TODO: Replace with actual API call
      // await api.post(`/api/drivers/{driverId}/earnings/incentives/${incentiveId}/claim`);

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Update local state
      setCompletedIncentives((prev) =>
        prev.map((i) =>
          i.id === incentiveId ? { ...i, status: 'CLAIMED' as const } : i
        )
      );

      Alert.alert('Success', 'Incentive bonus has been added to your wallet!');
    } catch (error) {
      Alert.alert('Error', 'Failed to claim incentive. Please try again.');
    } finally {
      setClaimingId(null);
    }
  };

  const getIncentiveIcon = (type: string) => {
    switch (type) {
      case 'RIDES_COUNT':
      case 'WEEKLY_TARGET':
        return 'car-sport-outline';
      case 'PEAK_HOURS':
        return 'time-outline';
      case 'STREAK':
        return 'flame-outline';
      case 'RATING_BONUS':
        return 'star-outline';
      case 'EARNINGS_TARGET':
        return 'cash-outline';
      case 'REFERRAL':
        return 'people-outline';
      default:
        return 'trophy-outline';
    }
  };

  const getIncentiveColor = (type: string) => {
    switch (type) {
      case 'RIDES_COUNT':
      case 'WEEKLY_TARGET':
        return '#10b981';
      case 'PEAK_HOURS':
        return '#f59e0b';
      case 'STREAK':
        return '#ef4444';
      case 'RATING_BONUS':
        return '#8b5cf6';
      case 'EARNINGS_TARGET':
        return '#3b82f6';
      case 'REFERRAL':
        return '#ec4899';
      default:
        return '#6b7280';
    }
  };

  const renderProgressBar = (progress: number, color: string) => (
    <View style={styles.progressBarContainer}>
      <View style={styles.progressBarBackground}>
        <View
          style={[
            styles.progressBarFill,
            { width: `${progress}%`, backgroundColor: color },
          ]}
        />
      </View>
      <Text style={styles.progressText}>{progress}%</Text>
    </View>
  );

  const renderIncentiveCard = (incentive: Incentive, showClaim: boolean = false) => {
    const color = getIncentiveColor(incentive.type);
    const isClaimable = incentive.status === 'COMPLETED';
    const isClaimed = incentive.status === 'CLAIMED';
    const isClaiming = claimingId === incentive.id;

    return (
      <View key={incentive.id} style={styles.incentiveCard}>
        <View style={styles.incentiveHeader}>
          <View style={[styles.incentiveIcon, { backgroundColor: `${color}20` }]}>
            <Ionicons name={getIncentiveIcon(incentive.type) as any} size={24} color={color} />
          </View>
          <View style={styles.incentiveInfo}>
            <Text style={styles.incentiveTitle}>{incentive.title}</Text>
            <Text style={styles.incentiveDescription}>{incentive.description}</Text>
          </View>
          <View style={styles.bonusContainer}>
            <Text style={[styles.bonusAmount, { color }]}>
              {'\u20B9'}{incentive.bonusAmount}
            </Text>
            <Text style={styles.bonusLabel}>Bonus</Text>
          </View>
        </View>

        {incentive.status === 'ACTIVE' && (
          <>
            <View style={styles.progressSection}>
              {renderProgressBar(incentive.progressPercentage, color)}
              <View style={styles.progressDetails}>
                <Text style={styles.progressCount}>
                  {incentive.currentValue} / {incentive.targetValue}
                </Text>
                {incentive.daysRemaining > 0 && (
                  <Text style={styles.daysRemaining}>
                    {incentive.daysRemaining} {incentive.daysRemaining === 1 ? 'day' : 'days'} left
                  </Text>
                )}
                {incentive.daysRemaining === 0 && incentive.endDate && (
                  <Text style={styles.daysRemainingUrgent}>Ends today!</Text>
                )}
              </View>
            </View>
          </>
        )}

        {showClaim && (
          <View style={styles.claimSection}>
            {isClaimable && (
              <TouchableOpacity
                style={[styles.claimButton, isClaiming && styles.claimButtonDisabled]}
                onPress={() => handleClaimIncentive(incentive.id)}
                disabled={isClaiming}
              >
                {isClaiming ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="gift-outline" size={18} color="#fff" />
                    <Text style={styles.claimButtonText}>Claim {'\u20B9'}{incentive.bonusAmount}</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
            {isClaimed && (
              <View style={styles.claimedBadge}>
                <Ionicons name="checkmark-circle" size={18} color="#10b981" />
                <Text style={styles.claimedText}>Claimed</Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  const renderAvailableChallenge = (challenge: Incentive) => {
    const color = getIncentiveColor(challenge.type);

    return (
      <View key={challenge.id} style={styles.challengeCard}>
        <View style={[styles.challengeIcon, { backgroundColor: `${color}20` }]}>
          <Ionicons name={getIncentiveIcon(challenge.type) as any} size={28} color={color} />
        </View>
        <View style={styles.challengeInfo}>
          <Text style={styles.challengeTitle}>{challenge.title}</Text>
          <Text style={styles.challengeDescription}>{challenge.description}</Text>
          <View style={styles.challengeReward}>
            <Text style={[styles.challengeRewardAmount, { color }]}>
              Earn {'\u20B9'}{challenge.bonusAmount}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={[styles.startButton, { backgroundColor: color }]}>
          <Text style={styles.startButtonText}>Start</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Tab Switcher */}
      <View style={styles.tabContainer}>
        {(['active', 'completed', 'available'] as TabType[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
            {tab === 'active' && activeIncentives.length > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{activeIncentives.length}</Text>
              </View>
            )}
            {tab === 'completed' && completedIncentives.filter(i => i.status === 'COMPLETED').length > 0 && (
              <View style={[styles.tabBadge, { backgroundColor: '#10b981' }]}>
                <Text style={styles.tabBadgeText}>
                  {completedIncentives.filter(i => i.status === 'COMPLETED').length}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {activeTab === 'active' && (
          <View style={styles.section}>
            {activeIncentives.length > 0 ? (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Active Incentives</Text>
                  <Text style={styles.sectionSubtitle}>
                    Complete challenges to earn bonuses
                  </Text>
                </View>
                {activeIncentives.map((incentive) => renderIncentiveCard(incentive))}
              </>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="trophy-outline" size={64} color="#d1d5db" />
                <Text style={styles.emptyTitle}>No Active Incentives</Text>
                <Text style={styles.emptyDescription}>
                  Check back later for new challenges and bonuses
                </Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'completed' && (
          <View style={styles.section}>
            {completedIncentives.length > 0 ? (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Completed Incentives</Text>
                  <Text style={styles.sectionSubtitle}>
                    Claim your earned bonuses
                  </Text>
                </View>
                {completedIncentives.map((incentive) =>
                  renderIncentiveCard(incentive, true)
                )}
              </>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle-outline" size={64} color="#d1d5db" />
                <Text style={styles.emptyTitle}>No Completed Incentives</Text>
                <Text style={styles.emptyDescription}>
                  Complete active incentives to see them here
                </Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'available' && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Available Challenges</Text>
              <Text style={styles.sectionSubtitle}>
                Start new challenges to earn more
              </Text>
            </View>
            {availableChallenges.map((challenge) => renderAvailableChallenge(challenge))}
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#10b981',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  tabTextActive: {
    color: '#10b981',
    fontWeight: '600',
  },
  tabBadge: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },
  tabBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  incentiveCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  incentiveHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  incentiveIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  incentiveInfo: {
    flex: 1,
  },
  incentiveTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  incentiveDescription: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
    lineHeight: 18,
  },
  bonusContainer: {
    alignItems: 'flex-end',
  },
  bonusAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  bonusLabel: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2,
  },
  progressSection: {
    marginTop: 16,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBarBackground: {
    flex: 1,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    width: 40,
    textAlign: 'right',
  },
  progressDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  progressCount: {
    fontSize: 13,
    color: '#6b7280',
  },
  daysRemaining: {
    fontSize: 13,
    color: '#6b7280',
  },
  daysRemainingUrgent: {
    fontSize: 13,
    color: '#ef4444',
    fontWeight: '500',
  },
  claimSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  claimButton: {
    backgroundColor: '#10b981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  claimButtonDisabled: {
    opacity: 0.7,
  },
  claimButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  claimedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  claimedText: {
    color: '#10b981',
    fontSize: 15,
    fontWeight: '600',
  },
  challengeCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  challengeIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  challengeInfo: {
    flex: 1,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  challengeDescription: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  challengeReward: {
    marginTop: 6,
  },
  challengeRewardAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  startButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'center',
  },
  bottomSpacer: {
    height: 40,
  },
});
