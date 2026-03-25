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
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface BankAccount {
  id: number;
  maskedAccountNumber: string;
  bankName: string;
  ifscCode: string;
  accountHolderName: string;
  isVerified: boolean;
  isPrimary: boolean;
}

interface Payout {
  id: number;
  amount: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  maskedAccountNumber: string;
  bankName: string;
  transactionId: string | null;
  isInstantPayout: boolean;
  instantPayoutFee: number;
  scheduledAt: string | null;
  processedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  failureReason: string | null;
}

export default function PayoutScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Mock data - replace with API calls
  const [walletBalance, setWalletBalance] = useState(15200);
  const [pendingPayout, setPendingPayout] = useState(0);
  const INSTANT_PAYOUT_FEE = 10;
  const MINIMUM_PAYOUT = 100;

  const [bankAccount, setBankAccount] = useState<BankAccount>({
    id: 1,
    maskedAccountNumber: '****1234',
    bankName: 'HDFC Bank',
    ifscCode: 'HDFC0001234',
    accountHolderName: 'John Doe',
    isVerified: true,
    isPrimary: true,
  });

  const [payoutHistory, setPayoutHistory] = useState<Payout[]>([
    {
      id: 1,
      amount: 5000,
      status: 'COMPLETED',
      maskedAccountNumber: '****1234',
      bankName: 'HDFC Bank',
      transactionId: 'TXN123456789',
      isInstantPayout: true,
      instantPayoutFee: 10,
      scheduledAt: null,
      processedAt: '2024-01-15T10:30:00',
      completedAt: '2024-01-15T10:32:00',
      createdAt: '2024-01-15T10:30:00',
      failureReason: null,
    },
    {
      id: 2,
      amount: 8500,
      status: 'COMPLETED',
      maskedAccountNumber: '****1234',
      bankName: 'HDFC Bank',
      transactionId: 'TXN123456790',
      isInstantPayout: false,
      instantPayoutFee: 0,
      scheduledAt: '2024-01-08T10:00:00',
      processedAt: '2024-01-08T10:00:00',
      completedAt: '2024-01-08T14:30:00',
      createdAt: '2024-01-07T23:59:00',
      failureReason: null,
    },
    {
      id: 3,
      amount: 3200,
      status: 'PROCESSING',
      maskedAccountNumber: '****1234',
      bankName: 'HDFC Bank',
      transactionId: null,
      isInstantPayout: true,
      instantPayoutFee: 10,
      scheduledAt: null,
      processedAt: '2024-01-18T14:00:00',
      completedAt: null,
      createdAt: '2024-01-18T14:00:00',
      failureReason: null,
    },
  ]);

  useEffect(() => {
    fetchPayoutData();
  }, []);

  const fetchPayoutData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API calls
      // const balanceResponse = await api.get('/api/drivers/{driverId}/earnings');
      // const payoutsResponse = await api.get('/api/drivers/{driverId}/earnings/payouts');
      // setWalletBalance(balanceResponse.data.walletBalance);
      // setPayoutHistory(payoutsResponse.data);
    } catch (error) {
      console.error('Failed to fetch payout data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPayoutData();
    setRefreshing(false);
  }, []);

  const handleInstantPayout = async () => {
    const amount = parseFloat(withdrawAmount);

    if (isNaN(amount) || amount < MINIMUM_PAYOUT) {
      Alert.alert('Invalid Amount', `Minimum payout amount is Rs. ${MINIMUM_PAYOUT}`);
      return;
    }

    if (amount + INSTANT_PAYOUT_FEE > walletBalance) {
      Alert.alert(
        'Insufficient Balance',
        `You need Rs. ${amount + INSTANT_PAYOUT_FEE} (including Rs. ${INSTANT_PAYOUT_FEE} fee) but only have Rs. ${walletBalance}`
      );
      return;
    }

    setIsProcessing(true);
    try {
      // TODO: Replace with actual API call
      // await api.post('/api/drivers/{driverId}/earnings/payouts/instant', { amount });

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Update local state
      setWalletBalance((prev) => prev - amount - INSTANT_PAYOUT_FEE);
      setPayoutHistory((prev) => [
        {
          id: Date.now(),
          amount,
          status: 'PROCESSING',
          maskedAccountNumber: bankAccount.maskedAccountNumber,
          bankName: bankAccount.bankName,
          transactionId: null,
          isInstantPayout: true,
          instantPayoutFee: INSTANT_PAYOUT_FEE,
          scheduledAt: null,
          processedAt: new Date().toISOString(),
          completedAt: null,
          createdAt: new Date().toISOString(),
          failureReason: null,
        },
        ...prev,
      ]);

      setShowWithdrawModal(false);
      setWithdrawAmount('');
      Alert.alert(
        'Payout Initiated',
        'Your instant payout is being processed. It should arrive within 30 minutes.'
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to process payout. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusColor = (status: Payout['status']) => {
    switch (status) {
      case 'COMPLETED':
        return '#10b981';
      case 'PROCESSING':
        return '#f59e0b';
      case 'PENDING':
        return '#6b7280';
      case 'FAILED':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getStatusIcon = (status: Payout['status']) => {
    switch (status) {
      case 'COMPLETED':
        return 'checkmark-circle';
      case 'PROCESSING':
        return 'time';
      case 'PENDING':
        return 'hourglass';
      case 'FAILED':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Available Balance</Text>
            <Ionicons name="wallet" size={24} color="#fff" />
          </View>
          <Text style={styles.balanceAmount}>
            {'\u20B9'}{walletBalance.toLocaleString()}
          </Text>
          <View style={styles.balanceFooter}>
            {pendingPayout > 0 && (
              <Text style={styles.pendingText}>
                {'\u20B9'}{pendingPayout.toLocaleString()} pending
              </Text>
            )}
            <Text style={styles.nextPayoutText}>
              Weekly payout on Monday
            </Text>
          </View>
        </View>

        {/* Withdraw Button */}
        <TouchableOpacity
          style={styles.withdrawButton}
          onPress={() => setShowWithdrawModal(true)}
        >
          <Ionicons name="flash" size={20} color="#fff" />
          <Text style={styles.withdrawButtonText}>Instant Withdraw</Text>
          <Text style={styles.withdrawFeeText}>Rs. {INSTANT_PAYOUT_FEE} fee</Text>
        </TouchableOpacity>

        {/* Bank Account Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bank Account</Text>
          <View style={styles.bankCard}>
            <View style={styles.bankIcon}>
              <Ionicons name="business-outline" size={24} color="#3b82f6" />
            </View>
            <View style={styles.bankInfo}>
              <Text style={styles.bankName}>{bankAccount.bankName}</Text>
              <Text style={styles.accountNumber}>
                A/C: {bankAccount.maskedAccountNumber}
              </Text>
              <Text style={styles.accountHolder}>
                {bankAccount.accountHolderName}
              </Text>
            </View>
            <View style={styles.bankStatus}>
              {bankAccount.isVerified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={14} color="#10b981" />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
              {bankAccount.isPrimary && (
                <Text style={styles.primaryText}>Primary</Text>
              )}
            </View>
          </View>
          <TouchableOpacity style={styles.editBankButton}>
            <Ionicons name="create-outline" size={18} color="#6b7280" />
            <Text style={styles.editBankText}>Edit Bank Details</Text>
          </TouchableOpacity>
        </View>

        {/* Payout History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payout History</Text>

          {payoutHistory.length > 0 ? (
            payoutHistory.map((payout) => (
              <View key={payout.id} style={styles.payoutCard}>
                <View style={styles.payoutLeft}>
                  <View
                    style={[
                      styles.payoutIcon,
                      { backgroundColor: `${getStatusColor(payout.status)}15` },
                    ]}
                  >
                    <Ionicons
                      name={getStatusIcon(payout.status) as any}
                      size={20}
                      color={getStatusColor(payout.status)}
                    />
                  </View>
                  <View style={styles.payoutInfo}>
                    <View style={styles.payoutRow}>
                      <Text style={styles.payoutAmount}>
                        {'\u20B9'}{payout.amount.toLocaleString()}
                      </Text>
                      {payout.isInstantPayout && (
                        <View style={styles.instantBadge}>
                          <Ionicons name="flash" size={10} color="#f59e0b" />
                          <Text style={styles.instantText}>Instant</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.payoutBank}>
                      {payout.bankName} {payout.maskedAccountNumber}
                    </Text>
                    <Text style={styles.payoutDate}>
                      {formatDate(payout.createdAt)}
                    </Text>
                    {payout.transactionId && (
                      <Text style={styles.payoutTxn}>
                        Ref: {payout.transactionId}
                      </Text>
                    )}
                    {payout.failureReason && (
                      <Text style={styles.payoutError}>
                        {payout.failureReason}
                      </Text>
                    )}
                  </View>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: `${getStatusColor(payout.status)}15` },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(payout.status) },
                    ]}
                  >
                    {payout.status.charAt(0) + payout.status.slice(1).toLowerCase()}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={64} color="#d1d5db" />
              <Text style={styles.emptyTitle}>No Payouts Yet</Text>
              <Text style={styles.emptyDescription}>
                Your payout history will appear here
              </Text>
            </View>
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Withdraw Modal */}
      <Modal
        visible={showWithdrawModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowWithdrawModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Instant Withdraw</Text>
              <TouchableOpacity
                onPress={() => setShowWithdrawModal(false)}
                disabled={isProcessing}
              >
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.modalLabel}>Amount to Withdraw</Text>
              <View style={styles.amountInputContainer}>
                <Text style={styles.currencySymbol}>{'\u20B9'}</Text>
                <TextInput
                  style={styles.amountInput}
                  value={withdrawAmount}
                  onChangeText={setWithdrawAmount}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#d1d5db"
                  editable={!isProcessing}
                />
              </View>

              <View style={styles.quickAmounts}>
                {[500, 1000, 2000, 5000].map((amount) => (
                  <TouchableOpacity
                    key={amount}
                    style={[
                      styles.quickAmountButton,
                      withdrawAmount === amount.toString() &&
                        styles.quickAmountButtonActive,
                    ]}
                    onPress={() => setWithdrawAmount(amount.toString())}
                    disabled={isProcessing}
                  >
                    <Text
                      style={[
                        styles.quickAmountText,
                        withdrawAmount === amount.toString() &&
                          styles.quickAmountTextActive,
                      ]}
                    >
                      {'\u20B9'}{amount}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalInfo}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Available Balance</Text>
                  <Text style={styles.infoValue}>
                    {'\u20B9'}{walletBalance.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Instant Payout Fee</Text>
                  <Text style={styles.infoValue}>
                    {'\u20B9'}{INSTANT_PAYOUT_FEE}
                  </Text>
                </View>
                {withdrawAmount && !isNaN(parseFloat(withdrawAmount)) && (
                  <View style={[styles.infoRow, styles.totalRow]}>
                    <Text style={styles.totalLabel}>You&apos;ll Receive</Text>
                    <Text style={styles.totalValue}>
                      {'\u20B9'}{parseFloat(withdrawAmount).toLocaleString()}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.bankPreview}>
                <Ionicons name="business-outline" size={20} color="#6b7280" />
                <Text style={styles.bankPreviewText}>
                  {bankAccount.bankName} - {bankAccount.maskedAccountNumber}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  isProcessing && styles.confirmButtonDisabled,
                ]}
                onPress={handleInstantPayout}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="flash" size={20} color="#fff" />
                    <Text style={styles.confirmButtonText}>
                      Withdraw Now
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <Text style={styles.disclaimerText}>
                Instant payouts are typically processed within 30 minutes. A fee of
                Rs. {INSTANT_PAYOUT_FEE} applies for each instant payout.
              </Text>
            </View>
          </View>
        </View>
      </Modal>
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
  content: {
    flex: 1,
  },
  balanceCard: {
    backgroundColor: '#10b981',
    margin: 16,
    borderRadius: 20,
    padding: 24,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  balanceAmount: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  balanceFooter: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pendingText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  nextPayoutText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  withdrawButton: {
    backgroundColor: '#111827',
    marginHorizontal: 16,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  withdrawButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  withdrawFeeText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  bankCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bankIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bankInfo: {
    flex: 1,
  },
  bankName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  accountNumber: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  accountHolder: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 2,
  },
  bankStatus: {
    alignItems: 'flex-end',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '500',
  },
  primaryText: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 4,
  },
  editBankButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
    marginTop: 8,
  },
  editBankText: {
    fontSize: 14,
    color: '#6b7280',
  },
  payoutCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  payoutLeft: {
    flexDirection: 'row',
    flex: 1,
  },
  payoutIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  payoutInfo: {
    flex: 1,
  },
  payoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  payoutAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  instantBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  instantText: {
    fontSize: 10,
    color: '#f59e0b',
    fontWeight: '500',
  },
  payoutBank: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  payoutDate: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  payoutTxn: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2,
  },
  payoutError: {
    fontSize: 12,
    color: '#ef4444',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    backgroundColor: '#fff',
    borderRadius: 16,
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
  },
  bottomSpacer: {
    height: 40,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  modalBody: {
    padding: 20,
  },
  modalLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  currencySymbol: {
    fontSize: 28,
    fontWeight: '600',
    color: '#111827',
    marginRight: 4,
  },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontWeight: '600',
    color: '#111827',
  },
  quickAmounts: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  quickAmountButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  quickAmountButtonActive: {
    backgroundColor: '#10b981',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  quickAmountTextActive: {
    color: '#fff',
  },
  modalInfo: {
    marginTop: 24,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    marginTop: 8,
    paddingTop: 16,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981',
  },
  bankPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 8,
  },
  bankPreviewText: {
    fontSize: 14,
    color: '#6b7280',
  },
  confirmButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
  },
  confirmButtonDisabled: {
    opacity: 0.7,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  disclaimerText: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 18,
  },
});
