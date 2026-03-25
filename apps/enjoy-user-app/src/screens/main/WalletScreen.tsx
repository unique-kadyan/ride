import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
  FlatList,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

interface WalletInfo {
  id: number;
  userId: number;
  balance: number;
  totalCredited: number;
  totalDebited: number;
  isActive: boolean;
  isFrozen: boolean;
  freezeReason: string | null;
  lastTransactionAt: string | null;
}

interface Transaction {
  id: number;
  transactionId: string;
  type: 'WALLET_TOPUP' | 'WALLET_DEBIT' | 'RIDE_PAYMENT' | 'RIDE_REFUND' | 'CASHBACK' | 'PROMOTIONAL_CREDIT';
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REVERSED';
  amount: number;
  description: string;
  createdAt: string;
  balanceAfter: number;
}

const quickAmounts = [100, 200, 500, 1000, 2000, 5000];

export default function WalletScreen() {
  const navigation = useNavigation();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [walletInfo, setWalletInfo] = useState<WalletInfo | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
  const [topupAmount, setTopupAmount] = useState('');
  const [selectedQuickAmount, setSelectedQuickAmount] = useState<number | null>(null);
  const [processingTopup, setProcessingTopup] = useState(false);

  useEffect(() => {
    fetchWalletData();
  }, []);

  const fetchWalletData = async () => {
    setLoading(true);
    try {
      // Mock API calls
      // const walletResponse = await apiClient.getWallet(userId);
      // const transactionsResponse = await apiClient.getWalletTransactions(userId);

      // Mock data
      setWalletInfo({
        id: 1,
        userId: 1,
        balance: 1250.50,
        totalCredited: 5000,
        totalDebited: 3749.50,
        isActive: true,
        isFrozen: false,
        freezeReason: null,
        lastTransactionAt: '2024-03-15T10:30:00',
      });

      setTransactions([
        {
          id: 1,
          transactionId: 'txn_abc123',
          type: 'WALLET_TOPUP',
          status: 'COMPLETED',
          amount: 500,
          description: 'Wallet topup via UPI',
          createdAt: '2024-03-15T10:30:00',
          balanceAfter: 1250.50,
        },
        {
          id: 2,
          transactionId: 'txn_def456',
          type: 'WALLET_DEBIT',
          status: 'COMPLETED',
          amount: 175,
          description: 'Payment for ride #1234',
          createdAt: '2024-03-14T18:45:00',
          balanceAfter: 750.50,
        },
        {
          id: 3,
          transactionId: 'txn_ghi789',
          type: 'CASHBACK',
          status: 'COMPLETED',
          amount: 25,
          description: 'Cashback on ride',
          createdAt: '2024-03-14T18:50:00',
          balanceAfter: 925.50,
        },
        {
          id: 4,
          transactionId: 'txn_jkl012',
          type: 'RIDE_REFUND',
          status: 'COMPLETED',
          amount: 150,
          description: 'Refund for cancelled ride',
          createdAt: '2024-03-13T14:20:00',
          balanceAfter: 1075.50,
        },
        {
          id: 5,
          transactionId: 'txn_mno345',
          type: 'PROMOTIONAL_CREDIT',
          status: 'COMPLETED',
          amount: 100,
          description: 'Welcome bonus',
          createdAt: '2024-03-10T09:00:00',
          balanceAfter: 100,
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch wallet data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchWalletData();
  };

  const handleQuickAmountSelect = (amount: number) => {
    setSelectedQuickAmount(amount);
    setTopupAmount(amount.toString());
  };

  const handleTopup = async () => {
    const amount = parseFloat(topupAmount);
    if (isNaN(amount) || amount < 100) {
      Alert.alert('Invalid Amount', 'Minimum topup amount is Rs.100');
      return;
    }
    if (amount > 10000) {
      Alert.alert('Invalid Amount', 'Maximum topup amount is Rs.10,000');
      return;
    }

    setProcessingTopup(true);
    try {
      // Mock API call to initiate topup
      // const response = await apiClient.initiateWalletTopup({ amount, paymentMethod: 'UPI' });
      // Open Razorpay checkout with response.razorpayOrderId

      // Mock success
      setTimeout(() => {
        setProcessingTopup(false);
        setShowAddMoneyModal(false);
        setTopupAmount('');
        setSelectedQuickAmount(null);

        // Update wallet balance (mock)
        if (walletInfo) {
          setWalletInfo({
            ...walletInfo,
            balance: walletInfo.balance + amount,
            totalCredited: walletInfo.totalCredited + amount,
          });
        }

        Alert.alert('Success', `Rs.${amount} added to your wallet!`);
        fetchWalletData();
      }, 2000);
    } catch (error) {
      setProcessingTopup(false);
      Alert.alert('Error', 'Failed to process topup. Please try again.');
    }
  };

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'WALLET_TOPUP':
        return '+';
      case 'WALLET_DEBIT':
      case 'RIDE_PAYMENT':
        return '-';
      case 'RIDE_REFUND':
      case 'CASHBACK':
      case 'PROMOTIONAL_CREDIT':
        return '+';
      default:
        return '*';
    }
  };

  const getTransactionColor = (type: Transaction['type']) => {
    switch (type) {
      case 'WALLET_TOPUP':
      case 'RIDE_REFUND':
      case 'CASHBACK':
      case 'PROMOTIONAL_CREDIT':
        return '#16a34a';
      case 'WALLET_DEBIT':
      case 'RIDE_PAYMENT':
        return '#dc2626';
      default:
        return '#6b7280';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Today, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  };

  const renderTransactionItem = ({ item }: { item: Transaction }) => (
    <View style={styles.transactionItem}>
      <View
        style={[
          styles.transactionIcon,
          { backgroundColor: getTransactionColor(item.type) + '15' },
        ]}
      >
        <Text style={[styles.transactionIconText, { color: getTransactionColor(item.type) }]}>
          {getTransactionIcon(item.type)}
        </Text>
      </View>

      <View style={styles.transactionDetails}>
        <Text style={styles.transactionDescription}>{item.description}</Text>
        <Text style={styles.transactionDate}>{formatDate(item.createdAt)}</Text>
      </View>

      <View style={styles.transactionAmountContainer}>
        <Text
          style={[
            styles.transactionAmount,
            { color: getTransactionColor(item.type) },
          ]}
        >
          {getTransactionIcon(item.type) === '+' ? '+' : '-'}Rs.{item.amount}
        </Text>
        <Text style={styles.transactionBalance}>Bal: Rs.{item.balanceAfter}</Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading wallet...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Wallet Card */}
      <View style={styles.walletCard}>
        <View style={styles.walletCardContent}>
          <Text style={styles.walletLabel}>Enjoy Wallet Balance</Text>
          <Text style={styles.walletBalance}>
            Rs.{walletInfo?.balance.toFixed(2) || '0.00'}
          </Text>

          {walletInfo?.isFrozen && (
            <View style={styles.frozenBadge}>
              <Text style={styles.frozenText}>Wallet Frozen</Text>
            </View>
          )}

          <View style={styles.walletStats}>
            <View style={styles.walletStat}>
              <Text style={styles.walletStatLabel}>Total Added</Text>
              <Text style={styles.walletStatValue}>Rs.{walletInfo?.totalCredited || 0}</Text>
            </View>
            <View style={styles.walletStatDivider} />
            <View style={styles.walletStat}>
              <Text style={styles.walletStatLabel}>Total Spent</Text>
              <Text style={styles.walletStatValue}>Rs.{walletInfo?.totalDebited || 0}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.addMoneyButton}
          onPress={() => setShowAddMoneyModal(true)}
          disabled={walletInfo?.isFrozen}
        >
          <Text style={styles.addMoneyButtonText}>+ Add Money</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => navigation.navigate('Payment' as never)}
        >
          <View style={styles.quickActionIcon}>
            <Text style={styles.quickActionIconText}>P</Text>
          </View>
          <Text style={styles.quickActionText}>Payment Methods</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickActionButton}>
          <View style={styles.quickActionIcon}>
            <Text style={styles.quickActionIconText}>?</Text>
          </View>
          <Text style={styles.quickActionText}>Help</Text>
        </TouchableOpacity>
      </View>

      {/* Transaction History */}
      <View style={styles.transactionsContainer}>
        <Text style={styles.sectionTitle}>Transaction History</Text>

        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>W</Text>
            <Text style={styles.emptyStateText}>No transactions yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Add money to your wallet to get started
            </Text>
          </View>
        ) : (
          <FlatList
            data={transactions}
            renderItem={renderTransactionItem}
            keyExtractor={(item) => item.transactionId}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={styles.transactionsList}
          />
        )}
      </View>

      {/* Add Money Modal */}
      <Modal
        visible={showAddMoneyModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddMoneyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Money to Wallet</Text>
              <TouchableOpacity onPress={() => setShowAddMoneyModal(false)}>
                <Text style={styles.modalClose}>X</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Enter Amount</Text>
            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>Rs.</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0"
                placeholderTextColor="#9ca3af"
                value={topupAmount}
                onChangeText={(text) => {
                  setTopupAmount(text);
                  setSelectedQuickAmount(null);
                }}
                keyboardType="numeric"
              />
            </View>

            <Text style={styles.quickAmountsLabel}>Quick Select</Text>
            <View style={styles.quickAmountsGrid}>
              {quickAmounts.map((amount) => (
                <TouchableOpacity
                  key={amount}
                  style={[
                    styles.quickAmountButton,
                    selectedQuickAmount === amount && styles.quickAmountButtonSelected,
                  ]}
                  onPress={() => handleQuickAmountSelect(amount)}
                >
                  <Text
                    style={[
                      styles.quickAmountText,
                      selectedQuickAmount === amount && styles.quickAmountTextSelected,
                    ]}
                  >
                    Rs.{amount}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.topupInfo}>
              <Text style={styles.topupInfoText}>
                Min: Rs.100 | Max: Rs.10,000 per transaction
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.proceedButton, processingTopup && styles.proceedButtonDisabled]}
              onPress={handleTopup}
              disabled={processingTopup}
            >
              {processingTopup ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.proceedButtonText}>Proceed to Pay</Text>
              )}
            </TouchableOpacity>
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
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  walletCard: {
    margin: 16,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#1e3a8a',
    shadowColor: '#1e3a8a',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  walletCardContent: {
    padding: 24,
  },
  walletLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 8,
  },
  walletBalance: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  frozenBadge: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  frozenText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  walletStats: {
    flexDirection: 'row',
    marginTop: 16,
  },
  walletStat: {
    flex: 1,
  },
  walletStatLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 4,
  },
  walletStatValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  walletStatDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 16,
  },
  addMoneyButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 14,
    alignItems: 'center',
  },
  addMoneyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  quickActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  quickActionIconText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  transactionsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  transactionsList: {
    paddingBottom: 20,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionIconText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  transactionAmountContainer: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  transactionBalance: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyStateIcon: {
    fontSize: 48,
    color: '#d1d5db',
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 4,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  modalClose: {
    fontSize: 24,
    color: '#6b7280',
    padding: 4,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: '600',
    color: '#374151',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    paddingVertical: 16,
  },
  quickAmountsLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 12,
  },
  quickAmountsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  quickAmountButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  quickAmountButtonSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  quickAmountTextSelected: {
    color: '#2563eb',
  },
  topupInfo: {
    backgroundColor: '#fef3c7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  topupInfoText: {
    fontSize: 12,
    color: '#92400e',
    textAlign: 'center',
  },
  proceedButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  proceedButtonDisabled: {
    backgroundColor: '#93c5fd',
  },
  proceedButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
