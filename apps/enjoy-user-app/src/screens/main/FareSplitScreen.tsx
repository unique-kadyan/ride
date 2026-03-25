import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../navigation/MainNavigator';

type FareSplitRouteProp = RouteProp<HomeStackParamList, 'FareSplit'>;
type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

type SplitType = 'EQUAL' | 'CUSTOM';

interface Participant {
  id: string;
  phone: string;
  name: string;
  amount: number;
  isAppUser: boolean;
  userId?: number;
}

interface RideDetails {
  id: number;
  pickupAddress: string;
  dropAddress: string;
  totalFare: number;
  completedAt: string;
}

export default function FareSplitScreen() {
  const route = useRoute<FareSplitRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { rideId } = route.params;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [splitType, setSplitType] = useState<SplitType>('EQUAL');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [newPhone, setNewPhone] = useState('');
  const [newName, setNewName] = useState('');
  const [rideDetails, setRideDetails] = useState<RideDetails | null>(null);

  // Mock ride data - replace with actual API call
  useEffect(() => {
    fetchRideDetails();
  }, [rideId]);

  const fetchRideDetails = async () => {
    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/rides/${rideId}`);
      // const data = await response.json();

      // Mock data
      setRideDetails({
        id: rideId,
        pickupAddress: 'Connaught Place, New Delhi',
        dropAddress: 'India Gate, New Delhi',
        totalFare: 450,
        completedAt: new Date().toISOString(),
      });

      // Add current user as first participant
      setParticipants([
        {
          id: '1',
          phone: '9876543210',
          name: 'You',
          amount: 0,
          isAppUser: true,
          userId: 1,
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to load ride details');
    } finally {
      setLoading(false);
    }
  };

  const calculateAmounts = () => {
    if (!rideDetails || participants.length === 0) return;

    if (splitType === 'EQUAL') {
      const equalAmount = Math.ceil(rideDetails.totalFare / participants.length);
      const remainder = rideDetails.totalFare - (equalAmount * (participants.length - 1));

      setParticipants(prev =>
        prev.map((p, index) => ({
          ...p,
          amount: index === 0 ? remainder : equalAmount,
        }))
      );
    }
  };

  useEffect(() => {
    calculateAmounts();
  }, [participants.length, splitType, rideDetails]);

  const addParticipant = () => {
    if (!newPhone || newPhone.length < 10) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    if (participants.some(p => p.phone === newPhone)) {
      Alert.alert('Error', 'This phone number is already added');
      return;
    }

    const newParticipant: Participant = {
      id: Date.now().toString(),
      phone: newPhone,
      name: newName || `Participant ${participants.length + 1}`,
      amount: 0,
      isAppUser: false, // Will be determined by backend
    };

    setParticipants([...participants, newParticipant]);
    setNewPhone('');
    setNewName('');
  };

  const removeParticipant = (id: string) => {
    if (participants.length <= 1) {
      Alert.alert('Error', 'At least one participant is required');
      return;
    }

    // Cannot remove self (first participant)
    if (id === participants[0].id) {
      Alert.alert('Error', 'You cannot remove yourself from the split');
      return;
    }

    setParticipants(participants.filter(p => p.id !== id));
  };

  const updateCustomAmount = (id: string, amount: string) => {
    const numAmount = parseFloat(amount) || 0;
    setParticipants(prev =>
      prev.map(p => (p.id === id ? { ...p, amount: numAmount } : p))
    );
  };

  const validateCustomAmounts = (): boolean => {
    if (splitType !== 'CUSTOM') return true;

    const total = participants.reduce((sum, p) => sum + p.amount, 0);
    if (Math.abs(total - (rideDetails?.totalFare || 0)) > 0.01) {
      Alert.alert(
        'Invalid Amounts',
        `Total amounts must equal Rs ${rideDetails?.totalFare}. Current total: Rs ${total.toFixed(2)}`
      );
      return false;
    }
    return true;
  };

  const handleSendSplitRequest = async () => {
    if (participants.length < 2) {
      Alert.alert('Error', 'Please add at least one other participant');
      return;
    }

    if (!validateCustomAmounts()) return;

    setSubmitting(true);

    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/rides/${rideId}/split`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     userId: 1, // Current user ID
      //     splitType,
      //     participants: participants.slice(1).map(p => ({
      //       phone: p.phone,
      //       name: p.name,
      //       customAmount: splitType === 'CUSTOM' ? p.amount : null,
      //     })),
      //   }),
      // });

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      Alert.alert(
        'Split Request Sent',
        'Your split request has been sent to all participants. They will receive a notification to accept or reject.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to send split request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading ride details...</Text>
      </View>
    );
  }

  if (!rideDetails) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load ride details</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchRideDetails}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Ride Summary */}
      <View style={styles.rideCard}>
        <Text style={styles.sectionTitle}>Ride Summary</Text>
        <View style={styles.rideDetails}>
          <View style={styles.addressRow}>
            <View style={styles.dot} />
            <Text style={styles.addressText}>{rideDetails.pickupAddress}</Text>
          </View>
          <View style={styles.addressLine} />
          <View style={styles.addressRow}>
            <View style={[styles.dot, styles.dropDot]} />
            <Text style={styles.addressText}>{rideDetails.dropAddress}</Text>
          </View>
        </View>
        <View style={styles.fareRow}>
          <Text style={styles.fareLabel}>Total Fare</Text>
          <Text style={styles.fareAmount}>Rs {rideDetails.totalFare}</Text>
        </View>
      </View>

      {/* Split Type Selector */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Split Type</Text>
        <View style={styles.splitTypeContainer}>
          <TouchableOpacity
            style={[
              styles.splitTypeButton,
              splitType === 'EQUAL' && styles.splitTypeButtonActive,
            ]}
            onPress={() => setSplitType('EQUAL')}
          >
            <Text
              style={[
                styles.splitTypeText,
                splitType === 'EQUAL' && styles.splitTypeTextActive,
              ]}
            >
              Equal Split
            </Text>
            <Text style={styles.splitTypeDesc}>Divide equally among all</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.splitTypeButton,
              splitType === 'CUSTOM' && styles.splitTypeButtonActive,
            ]}
            onPress={() => setSplitType('CUSTOM')}
          >
            <Text
              style={[
                styles.splitTypeText,
                splitType === 'CUSTOM' && styles.splitTypeTextActive,
              ]}
            >
              Custom Split
            </Text>
            <Text style={styles.splitTypeDesc}>Set custom amounts</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Participants List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Participants ({participants.length})
        </Text>
        {participants.map((participant, index) => (
          <View key={participant.id} style={styles.participantCard}>
            <View style={styles.participantInfo}>
              <View style={styles.participantAvatar}>
                <Text style={styles.avatarText}>
                  {participant.name[0].toUpperCase()}
                </Text>
              </View>
              <View style={styles.participantDetails}>
                <Text style={styles.participantName}>
                  {participant.name}
                  {index === 0 && ' (You)'}
                </Text>
                <Text style={styles.participantPhone}>{participant.phone}</Text>
              </View>
            </View>
            <View style={styles.participantAmount}>
              {splitType === 'CUSTOM' && index !== 0 ? (
                <TextInput
                  style={styles.amountInput}
                  value={participant.amount.toString()}
                  onChangeText={text => updateCustomAmount(participant.id, text)}
                  keyboardType="numeric"
                  placeholder="0"
                />
              ) : (
                <Text style={styles.amountText}>Rs {participant.amount}</Text>
              )}
              {index !== 0 && (
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeParticipant(participant.id)}
                >
                  <Text style={styles.removeButtonText}>X</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>

      {/* Add Participant */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Add Participant</Text>
        <View style={styles.addParticipantForm}>
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            value={newPhone}
            onChangeText={setNewPhone}
            keyboardType="phone-pad"
            maxLength={10}
          />
          <TextInput
            style={styles.input}
            placeholder="Name (optional)"
            value={newName}
            onChangeText={setNewName}
          />
          <TouchableOpacity style={styles.addButton} onPress={addParticipant}>
            <Text style={styles.addButtonText}>+ Add</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.helperText}>
          Non-app users will receive an SMS with a payment link
        </Text>
      </View>

      {/* Amount Summary */}
      {participants.length > 1 && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Split Summary</Text>
          {participants.map(p => (
            <View key={p.id} style={styles.summaryRow}>
              <Text style={styles.summaryName}>{p.name}</Text>
              <Text style={styles.summaryAmount}>Rs {p.amount}</Text>
            </View>
          ))}
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryTotal}>Total</Text>
            <Text style={styles.summaryTotalAmount}>
              Rs {participants.reduce((sum, p) => sum + p.amount, 0)}
            </Text>
          </View>
        </View>
      )}

      {/* Send Request Button */}
      <TouchableOpacity
        style={[
          styles.sendButton,
          (participants.length < 2 || submitting) && styles.sendButtonDisabled,
        ]}
        onPress={handleSendSplitRequest}
        disabled={participants.length < 2 || submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.sendButtonText}>Send Split Request</Text>
        )}
      </TouchableOpacity>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  rideCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  rideDetails: {
    marginBottom: 16,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22c55e',
    marginRight: 12,
  },
  dropDot: {
    backgroundColor: '#ef4444',
  },
  addressLine: {
    width: 2,
    height: 20,
    backgroundColor: '#e5e7eb',
    marginLeft: 4,
    marginVertical: 4,
  },
  addressText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  fareLabel: {
    fontSize: 16,
    color: '#6b7280',
  },
  fareAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  splitTypeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  splitTypeButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  splitTypeButtonActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  splitTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  splitTypeTextActive: {
    color: '#2563eb',
  },
  splitTypeDesc: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  participantCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  participantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  participantAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  participantDetails: {
    flex: 1,
  },
  participantName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  participantPhone: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  participantAmount: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  amountInput: {
    width: 80,
    height: 36,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    textAlign: 'right',
  },
  removeButton: {
    marginLeft: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: 'bold',
  },
  addParticipantForm: {
    gap: 12,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 14,
    backgroundColor: '#f9fafb',
  },
  addButton: {
    backgroundColor: '#2563eb',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  helperText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
    fontStyle: 'italic',
  },
  summaryCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  summaryName: {
    fontSize: 14,
    color: '#374151',
  },
  summaryAmount: {
    fontSize: 14,
    color: '#374151',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 8,
  },
  summaryTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  summaryTotalAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  sendButton: {
    backgroundColor: '#2563eb',
    marginHorizontal: 16,
    marginBottom: 16,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 32,
  },
});
