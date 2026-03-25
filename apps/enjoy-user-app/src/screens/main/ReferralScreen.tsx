import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Clipboard,
  TextInput,
  FlatList,
  Alert,
} from 'react-native';

interface ReferralStats {
  totalReferrals: number;
  completedReferrals: number;
  pendingReferrals: number;
  totalEarnings: number;
  pendingEarnings: number;
  referralsToNextBonus: number;
  nextBonusAmount: number;
}

interface ReferralHistory {
  id: number;
  refereeName: string;
  status: 'PENDING' | 'COMPLETED' | 'EXPIRED';
  rewardAmount: number;
  createdAt: string;
  completedAt?: string;
}

// Mock data
const mockReferralCode = 'ENJOY2024';
const mockStats: ReferralStats = {
  totalReferrals: 8,
  completedReferrals: 5,
  pendingReferrals: 3,
  totalEarnings: 500,
  pendingEarnings: 300,
  referralsToNextBonus: 5,
  nextBonusAmount: 500,
};

const mockHistory: ReferralHistory[] = [
  { id: 1, refereeName: 'Rahul S.', status: 'COMPLETED', rewardAmount: 100, createdAt: '2024-01-15', completedAt: '2024-01-16' },
  { id: 2, refereeName: 'Priya M.', status: 'COMPLETED', rewardAmount: 100, createdAt: '2024-01-10', completedAt: '2024-01-12' },
  { id: 3, refereeName: 'Amit K.', status: 'PENDING', rewardAmount: 100, createdAt: '2024-01-20' },
  { id: 4, refereeName: 'Sneha P.', status: 'COMPLETED', rewardAmount: 100, createdAt: '2024-01-05', completedAt: '2024-01-08' },
  { id: 5, refereeName: 'Vikram R.', status: 'PENDING', rewardAmount: 100, createdAt: '2024-01-22' },
];

export default function ReferralScreen() {
  const [showApplyCode, setShowApplyCode] = useState(false);
  const [referralCodeInput, setReferralCodeInput] = useState('');

  const shareMessage = `Join Enjoy Ride and get Rs.50 off your first ride! Use my referral code: ${mockReferralCode}. Download now: https://enjoyride.app`;

  const handleCopyCode = () => {
    Clipboard.setString(mockReferralCode);
    Alert.alert('Copied!', 'Referral code copied to clipboard');
  };

  const handleShare = async (platform?: string) => {
    try {
      await Share.share({
        message: shareMessage,
        title: 'Share Enjoy Ride',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleApplyCode = () => {
    if (!referralCodeInput.trim()) {
      Alert.alert('Error', 'Please enter a referral code');
      return;
    }
    // In production, this would call the API
    Alert.alert('Success', 'Referral code applied! You will get Rs.50 off your first ride.');
    setShowApplyCode(false);
    setReferralCodeInput('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return { bg: '#dcfce7', text: '#22c55e' };
      case 'PENDING':
        return { bg: '#fef3c7', text: '#f59e0b' };
      case 'EXPIRED':
        return { bg: '#fee2e2', text: '#ef4444' };
      default:
        return { bg: '#e5e7eb', text: '#6b7280' };
    }
  };

  const renderReferralItem = ({ item }: { item: ReferralHistory }) => {
    const statusColors = getStatusColor(item.status);
    return (
      <View style={styles.referralItem}>
        <View style={styles.referralItemLeft}>
          <View style={styles.referralAvatar}>
            <Text style={styles.referralAvatarText}>{item.refereeName[0]}</Text>
          </View>
          <View>
            <Text style={styles.referralName}>{item.refereeName}</Text>
            <Text style={styles.referralDate}>
              {new Date(item.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
              })}
            </Text>
          </View>
        </View>
        <View style={styles.referralItemRight}>
          <Text style={[styles.referralStatus, { backgroundColor: statusColors.bg, color: statusColors.text }]}>
            {item.status}
          </Text>
          {item.status === 'COMPLETED' && (
            <Text style={styles.referralReward}>+Rs.{item.rewardAmount}</Text>
          )}
        </View>
      </View>
    );
  };

  const progressPercentage = ((5 - mockStats.referralsToNextBonus) / 5) * 100;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Card with Referral Code */}
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>Refer & Earn</Text>
        <Text style={styles.headerSubtitle}>
          Invite friends and earn Rs.100 for each successful referral!
        </Text>

        <View style={styles.codeContainer}>
          <Text style={styles.codeLabel}>Your Referral Code</Text>
          <View style={styles.codeBox}>
            <Text style={styles.codeText}>{mockReferralCode}</Text>
            <TouchableOpacity style={styles.copyButton} onPress={handleCopyCode}>
              <Text style={styles.copyButtonText}>Copy</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Share Buttons */}
        <View style={styles.shareContainer}>
          <TouchableOpacity style={[styles.shareButton, styles.whatsappButton]} onPress={() => handleShare('whatsapp')}>
            <Text style={styles.shareButtonText}>WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.shareButton, styles.smsButton]} onPress={() => handleShare('sms')}>
            <Text style={styles.shareButtonText}>SMS</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.shareButton, styles.moreButton]} onPress={() => handleShare()}>
            <Text style={styles.shareButtonText}>More</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>Rs.{mockStats.totalEarnings}</Text>
            <Text style={styles.statLabel}>Total Earned</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{mockStats.completedReferrals}</Text>
            <Text style={styles.statLabel}>Successful</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{mockStats.pendingReferrals}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>
      </View>

      {/* Bonus Progress */}
      <View style={styles.bonusCard}>
        <View style={styles.bonusHeader}>
          <Text style={styles.bonusTitle}>Milestone Bonus</Text>
          <Text style={styles.bonusAmount}>Rs.{mockStats.nextBonusAmount}</Text>
        </View>
        <Text style={styles.bonusSubtitle}>
          {mockStats.referralsToNextBonus} more referrals to unlock bonus
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
        </View>
        <View style={styles.progressLabels}>
          <Text style={styles.progressLabel}>{5 - mockStats.referralsToNextBonus}/5 referrals</Text>
        </View>
      </View>

      {/* How it Works */}
      <View style={styles.howItWorksCard}>
        <Text style={styles.sectionTitle}>How it Works</Text>
        <View style={styles.stepContainer}>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <Text style={styles.stepText}>Share your code with friends</Text>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <Text style={styles.stepText}>Friend signs up with your code</Text>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <Text style={styles.stepText}>They get Rs.50 off first ride</Text>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>4</Text>
            </View>
            <Text style={styles.stepText}>You earn Rs.100 after their first ride</Text>
          </View>
        </View>
      </View>

      {/* Apply Referral Code Section */}
      {showApplyCode ? (
        <View style={styles.applyCodeCard}>
          <Text style={styles.sectionTitle}>Apply Referral Code</Text>
          <View style={styles.applyInputContainer}>
            <TextInput
              style={styles.applyInput}
              placeholder="Enter referral code"
              value={referralCodeInput}
              onChangeText={setReferralCodeInput}
              autoCapitalize="characters"
            />
            <TouchableOpacity style={styles.applyButton} onPress={handleApplyCode}>
              <Text style={styles.applyButtonText}>Apply</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={() => setShowApplyCode(false)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity style={styles.haveCodeButton} onPress={() => setShowApplyCode(true)}>
          <Text style={styles.haveCodeText}>Have a referral code?</Text>
        </TouchableOpacity>
      )}

      {/* Referral History */}
      <View style={styles.historyContainer}>
        <Text style={styles.sectionTitle}>Referral History</Text>
        {mockHistory.length > 0 ? (
          <FlatList
            data={mockHistory}
            renderItem={renderReferralItem}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
          />
        ) : (
          <View style={styles.emptyHistory}>
            <Text style={styles.emptyHistoryText}>No referrals yet</Text>
            <Text style={styles.emptyHistorySubtext}>Start sharing your code to earn rewards!</Text>
          </View>
        )}
      </View>

      {/* Terms */}
      <View style={styles.termsContainer}>
        <Text style={styles.termsTitle}>Terms & Conditions</Text>
        <Text style={styles.termsText}>
          - Referrer earns Rs.100 after referee completes first ride{'\n'}
          - Referee gets Rs.50 off their first ride{'\n'}
          - Bonus of Rs.500 for every 5 successful referrals{'\n'}
          - Rewards are credited to your wallet within 24 hours{'\n'}
          - Enjoy Ride reserves the right to modify or cancel the program
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  headerCard: {
    backgroundColor: '#2563eb',
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#bfdbfe',
    marginBottom: 24,
  },
  codeContainer: {
    marginBottom: 20,
  },
  codeLabel: {
    fontSize: 14,
    color: '#bfdbfe',
    marginBottom: 8,
  },
  codeBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  codeText: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    letterSpacing: 2,
  },
  copyButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  copyButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  shareContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  shareButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  whatsappButton: {
    backgroundColor: '#22c55e',
  },
  smsButton: {
    backgroundColor: '#3b82f6',
  },
  moreButton: {
    backgroundColor: '#6b7280',
  },
  shareButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  statsContainer: {
    padding: 16,
    marginTop: -12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  bonusCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  bonusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  bonusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  bonusAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  bonusSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#22c55e',
    borderRadius: 4,
  },
  progressLabels: {
    marginTop: 8,
    alignItems: 'flex-end',
  },
  progressLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  howItWorksCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  stepContainer: {
    gap: 16,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  stepText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  haveCodeButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
  },
  haveCodeText: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '600',
  },
  applyCodeCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  applyInputContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  applyInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  applyButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    borderRadius: 12,
    justifyContent: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  cancelText: {
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 12,
    fontSize: 14,
  },
  historyContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  referralItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  referralItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  referralAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  referralAvatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  referralName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  referralDate: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  referralItemRight: {
    alignItems: 'flex-end',
  },
  referralStatus: {
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  referralReward: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22c55e',
    marginTop: 4,
  },
  emptyHistory: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyHistoryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  emptyHistorySubtext: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  termsContainer: {
    marginHorizontal: 16,
    marginBottom: 32,
    padding: 16,
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
  },
  termsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  termsText: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 20,
  },
});
