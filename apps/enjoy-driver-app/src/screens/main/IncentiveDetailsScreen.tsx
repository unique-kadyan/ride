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
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';

interface IncentiveDetails {
  id: number;
  type: string;
  name: string;
  description: string;
  target: number;
  currentProgress: number;
  progressPercentage: number;
  bonusAmount: number;
  multiplier?: number;
  startDate: string;
  endDate: string;
  peakStartTime?: string;
  peakEndTime?: string;
  completed: boolean;
  completedAt?: string;
  claimedAt?: string;
  daysRemaining: number;
  hoursRemaining: number;
  isClaimable: boolean;
  tips: string;
}

interface ProgressHistory {
  date: string;
  progress: number;
  milestone?: string;
}

type RouteParams = {
  IncentiveDetails: {
    incentiveId: number;
  };
};

export default function IncentiveDetailsScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RouteParams, 'IncentiveDetails'>>();
  const { incentiveId } = route.params;

  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [incentive, setIncentive] = useState<IncentiveDetails | null>(null);
  const [progressHistory, setProgressHistory] = useState<ProgressHistory[]>([]);

  // Mock data - replace with API call
  useEffect(() => {
    fetchIncentiveDetails();
  }, [incentiveId]);

  const fetchIncentiveDetails = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await api.get(`/api/incentives/driver/${driverId}/${incentiveId}`);

      // Mock data
      await new Promise(resolve => setTimeout(resolve, 500));

      setIncentive({
        id: incentiveId,
        type: 'RIDES_COUNT',
        name: 'Complete 10 Rides Today',
        description: 'Complete 10 rides today to earn a bonus of Rs. 200. This incentive resets daily and helps you maximize your earnings during busy hours.',
        target: 10,
        currentProgress: 7,
        progressPercentage: 70,
        bonusAmount: 200,
        startDate: '2024-01-18',
        endDate: '2024-01-18',
        completed: false,
        daysRemaining: 0,
        hoursRemaining: 8,
        isClaimable: false,
        tips: 'Complete 3 more rides to earn the bonus!',
      });

      setProgressHistory([
        { date: '10:30 AM', progress: 1, milestone: 'First ride completed' },
        { date: '11:15 AM', progress: 2 },
        { date: '12:00 PM', progress: 3 },
        { date: '01:30 PM', progress: 4 },
        { date: '02:45 PM', progress: 5, milestone: 'Halfway there!' },
        { date: '03:30 PM', progress: 6 },
        { date: '04:15 PM', progress: 7 },
      ]);
    } catch (error) {
      console.error('Failed to fetch incentive details:', error);
      Alert.alert('Error', 'Failed to load incentive details');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimBonus = async () => {
    if (!incentive?.isClaimable) return;

    setClaiming(true);
    try {
      // TODO: Replace with actual API call
      // await api.post(`/api/incentives/claim/${incentiveId}?driverId=${driverId}`);

      await new Promise(resolve => setTimeout(resolve, 1000));

      setIncentive(prev => prev ? { ...prev, claimedAt: new Date().toISOString(), isClaimable: false } : null);
      Alert.alert('Success', `Rs. ${incentive.bonusAmount} has been added to your wallet!`);
    } catch (error) {
      Alert.alert('Error', 'Failed to claim bonus. Please try again.');
    } finally {
      setClaiming(false);
    }
  };

  const getIncentiveIcon = (type: string) => {
    switch (type) {
      case 'RIDES_COUNT':
      case 'WEEKLY_TARGET':
        return 'car-sport';
      case 'PEAK_HOURS':
        return 'time';
      case 'STREAK':
        return 'flame';
      case 'EARNINGS_TARGET':
        return 'cash';
      case 'ACCEPTANCE_RATE':
        return 'checkmark-done';
      case 'REFERRAL':
        return 'people';
      default:
        return 'trophy';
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
      case 'EARNINGS_TARGET':
        return '#3b82f6';
      case 'ACCEPTANCE_RATE':
        return '#8b5cf6';
      case 'REFERRAL':
        return '#ec4899';
      default:
        return '#6b7280';
    }
  };

  const getTipsForType = (type: string): string[] => {
    switch (type) {
      case 'RIDES_COUNT':
        return [
          'Stay online during busy hours for more ride requests',
          'Accept rides quickly to maximize your chances',
          'Short rides count too - every ride matters!',
        ];
      case 'PEAK_HOURS':
        return [
          'Peak hours are 8-10 AM and 6-8 PM',
          'Position yourself near office areas during morning peak',
          'Be near residential areas during evening peak',
        ];
      case 'STREAK':
        return [
          'Accept every ride request to maintain your streak',
          'Avoid cancellations - they reset your streak',
          'Take breaks between rides if needed, but stay online',
        ];
      case 'EARNINGS_TARGET':
        return [
          'Focus on longer rides for higher earnings',
          'Take advantage of surge pricing areas',
          'Complete more rides during peak hours',
        ];
      case 'ACCEPTANCE_RATE':
        return [
          'Accept as many rides as possible',
          'Only decline if absolutely necessary',
          'Your rate is calculated over your last 100 requests',
        ];
      case 'REFERRAL':
        return [
          'Share your referral code with friends',
          'They need to complete their first ride',
          'Both of you earn a bonus!',
        ];
      default:
        return ['Complete the target to earn your bonus!'];
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  if (!incentive) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
        <Text style={styles.errorText}>Incentive not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const color = getIncentiveColor(incentive.type);
  const tips = getTipsForType(incentive.type);

  return (
    <ScrollView style={styles.container}>
      {/* Header Card */}
      <View style={[styles.headerCard, { backgroundColor: color }]}>
        <View style={styles.headerContent}>
          <View style={styles.iconContainer}>
            <Ionicons name={getIncentiveIcon(incentive.type) as any} size={40} color="#fff" />
          </View>
          <Text style={styles.incentiveName}>{incentive.name}</Text>
          <Text style={styles.incentiveDescription}>{incentive.description}</Text>

          <View style={styles.bonusBox}>
            <Text style={styles.bonusLabel}>Bonus Amount</Text>
            <Text style={styles.bonusValue}>{'\u20B9'}{incentive.bonusAmount}</Text>
          </View>
        </View>
      </View>

      {/* Progress Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Progress</Text>

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressCount}>
              {incentive.currentProgress} / {incentive.target}
            </Text>
            <Text style={styles.progressPercentage}>{incentive.progressPercentage}%</Text>
          </View>

          <View style={styles.progressBarBackground}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${incentive.progressPercentage}%`, backgroundColor: color }
              ]}
            />
          </View>

          {!incentive.completed && (
            <View style={styles.timeRemaining}>
              <Ionicons name="time-outline" size={16} color="#6b7280" />
              <Text style={styles.timeRemainingText}>
                {incentive.daysRemaining > 0
                  ? `${incentive.daysRemaining} days remaining`
                  : incentive.hoursRemaining > 0
                    ? `${incentive.hoursRemaining} hours remaining`
                    : 'Ends soon!'}
              </Text>
            </View>
          )}

          {incentive.completed && !incentive.claimedAt && (
            <View style={styles.completedBanner}>
              <Ionicons name="checkmark-circle" size={24} color="#10b981" />
              <Text style={styles.completedText}>Target Achieved!</Text>
            </View>
          )}

          {incentive.claimedAt && (
            <View style={styles.claimedBanner}>
              <Ionicons name="gift" size={24} color="#10b981" />
              <Text style={styles.claimedText}>Bonus Claimed</Text>
            </View>
          )}
        </View>

        {/* Tip Banner */}
        <View style={[styles.tipBanner, { backgroundColor: `${color}15` }]}>
          <Ionicons name="bulb" size={20} color={color} />
          <Text style={[styles.tipBannerText, { color }]}>{incentive.tips}</Text>
        </View>
      </View>

      {/* Progress History */}
      {progressHistory.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Progress History</Text>

          <View style={styles.historyCard}>
            {progressHistory.map((item, index) => (
              <View key={index} style={styles.historyItem}>
                <View style={styles.historyTimeline}>
                  <View style={[styles.historyDot, { backgroundColor: color }]} />
                  {index < progressHistory.length - 1 && (
                    <View style={styles.historyLine} />
                  )}
                </View>
                <View style={styles.historyContent}>
                  <Text style={styles.historyTime}>{item.date}</Text>
                  <Text style={styles.historyProgress}>
                    Ride #{item.progress} completed
                  </Text>
                  {item.milestone && (
                    <View style={[styles.milestoneBadge, { backgroundColor: `${color}20` }]}>
                      <Ionicons name="star" size={12} color={color} />
                      <Text style={[styles.milestoneText, { color }]}>{item.milestone}</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Tips Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tips to Complete</Text>

        <View style={styles.tipsCard}>
          {tips.map((tip, index) => (
            <View key={index} style={styles.tipItem}>
              <View style={[styles.tipNumber, { backgroundColor: `${color}20` }]}>
                <Text style={[styles.tipNumberText, { color }]}>{index + 1}</Text>
              </View>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Claim Button */}
      {incentive.isClaimable && (
        <View style={styles.claimSection}>
          <TouchableOpacity
            style={[styles.claimButton, { backgroundColor: color }]}
            onPress={handleClaimBonus}
            disabled={claiming}
          >
            {claiming ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="gift-outline" size={22} color="#fff" />
                <Text style={styles.claimButtonText}>
                  Claim {'\u20B9'}{incentive.bonusAmount} Bonus
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.bottomSpacer} />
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#374151',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerCard: {
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    padding: 24,
    paddingTop: 16,
  },
  headerContent: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  incentiveName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  incentiveDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  bonusBox: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  bonusLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  bonusValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  progressCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressCount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  progressPercentage: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  progressBarBackground: {
    height: 12,
    backgroundColor: '#e5e7eb',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  timeRemaining: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 6,
  },
  timeRemainingText: {
    fontSize: 14,
    color: '#6b7280',
  },
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 8,
    backgroundColor: '#dcfce7',
    padding: 12,
    borderRadius: 8,
  },
  completedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10b981',
  },
  claimedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 8,
    backgroundColor: '#dcfce7',
    padding: 12,
    borderRadius: 8,
  },
  claimedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10b981',
  },
  tipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
    gap: 12,
  },
  tipBannerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  historyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  historyItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  historyTimeline: {
    alignItems: 'center',
    marginRight: 12,
  },
  historyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  historyLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 4,
  },
  historyContent: {
    flex: 1,
    paddingBottom: 16,
  },
  historyTime: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 2,
  },
  historyProgress: {
    fontSize: 14,
    color: '#374151',
  },
  milestoneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 6,
    gap: 4,
  },
  milestoneText: {
    fontSize: 12,
    fontWeight: '500',
  },
  tipsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  tipNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  tipNumberText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    paddingTop: 4,
  },
  claimSection: {
    padding: 16,
    paddingTop: 0,
  },
  claimButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
  },
  claimButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 40,
  },
});
