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
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';

type PaymentMethod = 'UPI' | 'CARD' | 'WALLET' | 'CASH';

interface SavedCard {
  id: string;
  lastFour: string;
  network: string;
  type: string;
  expiryMonth: string;
  expiryYear: string;
}

interface WalletInfo {
  balance: number;
  isActive: boolean;
}

const paymentMethods = [
  { id: 'WALLET' as PaymentMethod, name: 'Enjoy Wallet', icon: 'W', description: 'Pay using wallet balance' },
  { id: 'UPI' as PaymentMethod, name: 'UPI', icon: 'U', description: 'GPay, PhonePe, Paytm' },
  { id: 'CARD' as PaymentMethod, name: 'Credit/Debit Card', icon: 'C', description: 'Visa, Mastercard, RuPay' },
  { id: 'CASH' as PaymentMethod, name: 'Cash', icon: '$', description: 'Pay driver directly' },
];

export default function PaymentScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { rideId, amount, onPaymentMethodSelected } = (route.params as any) || {};

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('WALLET');
  const [loading, setLoading] = useState(false);
  const [walletInfo, setWalletInfo] = useState<WalletInfo>({ balance: 500, isActive: true });
  const [savedCards, setSavedCards] = useState<SavedCard[]>([
    { id: '1', lastFour: '4242', network: 'Visa', type: 'credit', expiryMonth: '12', expiryYear: '25' },
    { id: '2', lastFour: '8888', network: 'Mastercard', type: 'debit', expiryMonth: '06', expiryYear: '26' },
  ]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [upiVpa, setUpiVpa] = useState('');
  const [showAddCardModal, setShowAddCardModal] = useState(false);

  useEffect(() => {
    fetchWalletInfo();
    fetchSavedCards();
  }, []);

  const fetchWalletInfo = async () => {
    // Mock API call
    try {
      // const response = await apiClient.getWallet(userId);
      // setWalletInfo(response.data);
    } catch (error) {
      console.log('Failed to fetch wallet info', error);
    }
  };

  const fetchSavedCards = async () => {
    // Mock API call
    try {
      // const response = await apiClient.getSavedCards(userId);
      // setSavedCards(response.data);
    } catch (error) {
      console.log('Failed to fetch saved cards', error);
    }
  };

  const handleMethodSelect = (method: PaymentMethod) => {
    setSelectedMethod(method);
    if (method === 'CARD') {
      setSelectedCardId(savedCards.length > 0 ? savedCards[0].id : null);
    } else {
      setSelectedCardId(null);
    }
  };

  const handleConfirmPaymentMethod = () => {
    if (selectedMethod === 'UPI' && !upiVpa) {
      setShowUpiModal(true);
      return;
    }

    if (selectedMethod === 'CARD' && !selectedCardId && savedCards.length === 0) {
      setShowAddCardModal(true);
      return;
    }

    if (selectedMethod === 'WALLET' && walletInfo.balance < (amount || 0)) {
      Alert.alert(
        'Insufficient Balance',
        'Your wallet balance is low. Would you like to add money?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add Money', onPress: () => navigation.navigate('Wallet' as never) },
        ]
      );
      return;
    }

    if (onPaymentMethodSelected) {
      onPaymentMethodSelected({
        method: selectedMethod,
        cardId: selectedCardId,
        upiVpa: upiVpa,
      });
    }
    navigation.goBack();
  };

  const handleAddNewCard = () => {
    setShowAddCardModal(true);
  };

  const renderPaymentMethodCard = (method: typeof paymentMethods[0]) => {
    const isSelected = selectedMethod === method.id;
    const isWallet = method.id === 'WALLET';

    return (
      <TouchableOpacity
        key={method.id}
        style={[styles.methodCard, isSelected && styles.methodCardSelected]}
        onPress={() => handleMethodSelect(method.id)}
        activeOpacity={0.7}
      >
        <View style={[styles.methodIcon, isSelected && styles.methodIconSelected]}>
          <Text style={[styles.methodIconText, isSelected && styles.methodIconTextSelected]}>
            {method.icon}
          </Text>
        </View>

        <View style={styles.methodInfo}>
          <View style={styles.methodNameRow}>
            <Text style={[styles.methodName, isSelected && styles.methodNameSelected]}>
              {method.name}
            </Text>
            {isWallet && (
              <View style={styles.walletBalanceBadge}>
                <Text style={styles.walletBalanceText}>Rs.{walletInfo.balance}</Text>
              </View>
            )}
          </View>
          <Text style={styles.methodDescription}>{method.description}</Text>
        </View>

        <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
          {isSelected && <View style={styles.radioInner} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Payment Method</Text>
        {amount && (
          <View style={styles.amountBadge}>
            <Text style={styles.amountText}>Rs.{amount}</Text>
          </View>
        )}
      </View>

      {/* Payment Methods */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Payment Method</Text>
        {paymentMethods.map(renderPaymentMethodCard)}
      </View>

      {/* Saved Cards Section - Only show when CARD is selected */}
      {selectedMethod === 'CARD' && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Saved Cards</Text>
            <TouchableOpacity onPress={handleAddNewCard}>
              <Text style={styles.addNewText}>+ Add New</Text>
            </TouchableOpacity>
          </View>

          {savedCards.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No saved cards</Text>
              <TouchableOpacity style={styles.addCardButton} onPress={handleAddNewCard}>
                <Text style={styles.addCardButtonText}>Add Card</Text>
              </TouchableOpacity>
            </View>
          ) : (
            savedCards.map((card) => (
              <TouchableOpacity
                key={card.id}
                style={[styles.cardItem, selectedCardId === card.id && styles.cardItemSelected]}
                onPress={() => setSelectedCardId(card.id)}
              >
                <View style={styles.cardIconContainer}>
                  <Text style={styles.cardNetworkIcon}>
                    {card.network === 'Visa' ? 'V' : card.network === 'Mastercard' ? 'M' : 'R'}
                  </Text>
                </View>
                <View style={styles.cardDetails}>
                  <Text style={styles.cardNumber}>**** **** **** {card.lastFour}</Text>
                  <Text style={styles.cardExpiry}>
                    {card.type.charAt(0).toUpperCase() + card.type.slice(1)} | Expires {card.expiryMonth}/{card.expiryYear}
                  </Text>
                </View>
                <View style={[styles.radioOuter, selectedCardId === card.id && styles.radioOuterSelected]}>
                  {selectedCardId === card.id && <View style={styles.radioInner} />}
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      )}

      {/* UPI Section - Only show when UPI is selected */}
      {selectedMethod === 'UPI' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>UPI Details</Text>
          <View style={styles.upiInputContainer}>
            <TextInput
              style={styles.upiInput}
              placeholder="Enter UPI ID (e.g., yourname@upi)"
              placeholderTextColor="#9ca3af"
              value={upiVpa}
              onChangeText={setUpiVpa}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>
          <View style={styles.upiAppsRow}>
            {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
              <TouchableOpacity key={app} style={styles.upiAppButton}>
                <Text style={styles.upiAppIcon}>{app[0]}</Text>
                <Text style={styles.upiAppName}>{app}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Wallet Quick Actions - Only show when WALLET is selected */}
      {selectedMethod === 'WALLET' && (
        <View style={styles.section}>
          <View style={styles.walletCard}>
            <View style={styles.walletHeader}>
              <Text style={styles.walletTitle}>Enjoy Wallet</Text>
              <Text style={styles.walletBalance}>Rs.{walletInfo.balance}</Text>
            </View>
            <TouchableOpacity
              style={styles.addMoneyButton}
              onPress={() => navigation.navigate('Wallet' as never)}
            >
              <Text style={styles.addMoneyButtonText}>+ Add Money</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Confirm Button */}
      <TouchableOpacity
        style={[styles.confirmButton, loading && styles.confirmButtonDisabled]}
        onPress={handleConfirmPaymentMethod}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.confirmButtonText}>
            Confirm {selectedMethod === 'CASH' ? 'Cash Payment' : 'Payment Method'}
          </Text>
        )}
      </TouchableOpacity>

      {/* Security Note */}
      <View style={styles.securityNote}>
        <Text style={styles.securityIcon}>*</Text>
        <Text style={styles.securityText}>
          Your payment information is secured with 256-bit encryption
        </Text>
      </View>

      {/* UPI Modal */}
      <Modal visible={showUpiModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enter UPI ID</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="yourname@upi"
              placeholderTextColor="#9ca3af"
              value={upiVpa}
              onChangeText={setUpiVpa}
              autoCapitalize="none"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowUpiModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirmButton}
                onPress={() => {
                  setShowUpiModal(false);
                  if (upiVpa) handleConfirmPaymentMethod();
                }}
              >
                <Text style={styles.modalConfirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  amountBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  amountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563eb',
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  addNewText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563eb',
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  methodCardSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  methodIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  methodIconSelected: {
    backgroundColor: '#2563eb',
  },
  methodIconText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6b7280',
  },
  methodIconTextSelected: {
    color: '#fff',
  },
  methodInfo: {
    flex: 1,
  },
  methodNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  methodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginRight: 8,
  },
  methodNameSelected: {
    color: '#2563eb',
  },
  walletBalanceBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  walletBalanceText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16a34a',
  },
  methodDescription: {
    fontSize: 13,
    color: '#6b7280',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterSelected: {
    borderColor: '#2563eb',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2563eb',
  },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardItemSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  cardIconContainer: {
    width: 40,
    height: 28,
    borderRadius: 4,
    backgroundColor: '#1e3a8a',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardNetworkIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  cardDetails: {
    flex: 1,
  },
  cardNumber: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  cardExpiry: {
    fontSize: 12,
    color: '#6b7280',
  },
  emptyState: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  addCardButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addCardButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  upiInputContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 16,
  },
  upiInput: {
    padding: 14,
    fontSize: 16,
    color: '#111827',
  },
  upiAppsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  upiAppButton: {
    alignItems: 'center',
    padding: 12,
  },
  upiAppIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f3f4f6',
    textAlign: 'center',
    lineHeight: 48,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 6,
  },
  upiAppName: {
    fontSize: 12,
    color: '#6b7280',
  },
  walletCard: {
    backgroundColor: '#1e3a8a',
    borderRadius: 16,
    padding: 20,
  },
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  walletTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  walletBalance: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  addMoneyButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  addMoneyButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#2563eb',
    marginHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmButtonDisabled: {
    backgroundColor: '#93c5fd',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    marginBottom: 32,
  },
  securityIcon: {
    fontSize: 14,
    color: '#16a34a',
    marginRight: 6,
  },
  securityText: {
    fontSize: 12,
    color: '#6b7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#111827',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6b7280',
  },
  modalConfirmButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#2563eb',
    alignItems: 'center',
  },
  modalConfirmText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});
