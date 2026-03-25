import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../navigation/MainNavigator';

type SplitRequestRouteProp = RouteProp<HomeStackParamList, 'SplitRequest'>;
type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

interface SplitDetails {
  splitId: number;
  rideId: number;
  initiatorName: string;
  initiatorPhone: string;
  pickupAddress: string;
  dropAddress: string;
  totalFare: number;
  myAmount: number;
  splitType: 'EQUAL' | 'CUSTOM';
  participantsCount: number;
  expiresAt: string;
  createdAt: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'PAID' | 'EXPIRED';
}

export default function SplitRequestScreen() {
  const route = useRoute<SplitRequestRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { splitId } = route.params;

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [splitDetails, setSplitDetails] = useState<SplitDetails | null>(null);

  useEffect(() => {
    fetchSplitDetails();
  }, [splitId]);

  const fetchSplitDetails = async () => {
    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/rides/split/${splitId}`);
      // const data = await response.json();

      // Mock data
      setSplitDetails({
        splitId: splitId,
        rideId: 123,
        initiatorName: 'Priya Sharma',
        initiatorPhone: '9876543210',
        pickupAddress: 'Connaught Place, New Delhi',
        dropAddress: 'India Gate, New Delhi',
        totalFare: 450,
        myAmount: 150,
        splitType: 'EQUAL',
        participantsCount: 3,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        status: 'PENDING',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to load split details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diffMs = expires.getTime() - now.getTime();

    if (diffMs <= 0) return 'Expired';

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    }
    return `${minutes}m remaining`;
  };

  const handleAccept = async () => {
    Alert.alert(
      'Accept Split Request',
      `You are agreeing to pay Rs ${splitDetails?.myAmount} for this ride. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: async () => {
            setProcessing(true);
            try {
              // TODO: Replace with actual API call
              // await fetch(`/api/rides/split/${splitId}/accept`, {
              //   method: 'POST',
              //   headers: { 'Content-Type': 'application/json' },
              //   body: JSON.stringify({ userId: currentUserId }),
              // });

              await new Promise(resolve => setTimeout(resolve, 1000));

              Alert.alert(
                'Accepted',
                'You have accepted the split request. Please proceed to payment.',
                [
                  {
                    text: 'Pay Now',
                    onPress: () => {
                      // Navigate to payment screen
                      // navigation.navigate('Payment', { splitId, amount: splitDetails?.myAmount });
                      navigation.goBack();
                    },
                  },
                  {
                    text: 'Pay Later',
                    onPress: () => navigation.goBack(),
                  },
                ]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to accept split request');
            } finally {
              setProcessing(false);
            }
          },
        },
      ]
    );
  };

  const handleReject = async () => {
    Alert.alert(
      'Reject Split Request',
      'Are you sure you want to reject this split request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            setProcessing(true);
            try {
              // TODO: Replace with actual API call
              // await fetch(`/api/rides/split/${splitId}/reject`, {
              //   method: 'POST',
              //   headers: { 'Content-Type': 'application/json' },
              //   body: JSON.stringify({ userId: currentUserId }),
              // });

              await new Promise(resolve => setTimeout(resolve, 1000));

              Alert.alert('Rejected', 'You have rejected the split request.', [
                {
                  text: 'OK',
                  onPress: () => navigation.goBack(),
                },
              ]);
            } catch (error) {
              Alert.alert('Error', 'Failed to reject split request');
            } finally {
              setProcessing(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading split details...</Text>
      </View>
    );
  }

  if (!splitDetails) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load split details</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchSplitDetails}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isExpired = new Date(splitDetails.expiresAt) < new Date();
  const canRespond = splitDetails.status === 'PENDING' && !isExpired;

  return (
    <ScrollView style={styles.container}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.requestFromContainer}>
          <Text style={styles.requestFromLabel}>Split request from</Text>
          <Text style={styles.initiatorName}>{splitDetails.initiatorName}</Text>
          <Text style={styles.initiatorPhone}>{splitDetails.initiatorPhone}</Text>
        </View>

        <View style={styles.amountContainer}>
          <Text style={styles.amountLabel}>Your Share</Text>
          <Text style={styles.amount}>Rs {splitDetails.myAmount}</Text>
          <Text style={styles.ofTotal}>
            of Rs {splitDetails.totalFare} total
          </Text>
        </View>

        {canRespond && (
          <View style={styles.expiryBadge}>
            <Text style={styles.expiryText}>
              {getTimeRemaining(splitDetails.expiresAt)}
            </Text>
          </View>
        )}

        {isExpired && (
          <View style={[styles.expiryBadge, styles.expiredBadge]}>
            <Text style={[styles.expiryText, styles.expiredText]}>Expired</Text>
          </View>
        )}
      </View>

      {/* Ride Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ride Details</Text>
        <View style={styles.rideDetails}>
          <View style={styles.addressRow}>
            <View style={styles.dot} />
            <View style={styles.addressContent}>
              <Text style={styles.addressLabel}>Pickup</Text>
              <Text style={styles.addressText}>{splitDetails.pickupAddress}</Text>
            </View>
          </View>
          <View style={styles.addressLine} />
          <View style={styles.addressRow}>
            <View style={[styles.dot, styles.dropDot]} />
            <View style={styles.addressContent}>
              <Text style={styles.addressLabel}>Drop</Text>
              <Text style={styles.addressText}>{splitDetails.dropAddress}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Split Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Split Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Split Type</Text>
          <Text style={styles.infoValue}>
            {splitDetails.splitType === 'EQUAL' ? 'Equal Split' : 'Custom Split'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Participants</Text>
          <Text style={styles.infoValue}>{splitDetails.participantsCount} people</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Requested On</Text>
          <Text style={styles.infoValue}>{formatDate(splitDetails.createdAt)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Status</Text>
          <View
            style={[
              styles.statusBadge,
              splitDetails.status === 'ACCEPTED' && styles.acceptedBadge,
              splitDetails.status === 'REJECTED' && styles.rejectedBadge,
              splitDetails.status === 'PAID' && styles.paidBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                splitDetails.status === 'ACCEPTED' && styles.acceptedText,
                splitDetails.status === 'REJECTED' && styles.rejectedText,
                splitDetails.status === 'PAID' && styles.paidText,
              ]}
            >
              {splitDetails.status}
            </Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      {canRespond && (
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.rejectButton]}
            onPress={handleReject}
            disabled={processing}
          >
            {processing ? (
              <ActivityIndicator color="#ef4444" />
            ) : (
              <Text style={styles.rejectButtonText}>Reject</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.acceptButton]}
            onPress={handleAccept}
            disabled={processing}
          >
            {processing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.acceptButtonText}>Accept</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {splitDetails.status === 'ACCEPTED' && (
        <TouchableOpacity style={styles.payButton}>
          <Text style={styles.payButtonText}>Pay Rs {splitDetails.myAmount}</Text>
        </TouchableOpacity>
      )}

      {splitDetails.status === 'PAID' && (
        <View style={styles.paidContainer}>
          <Text style={styles.paidIcon}>Check</Text>
          <Text style={styles.paidMessage}>Payment completed</Text>
        </View>
      )}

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
  headerCard: {
    backgroundColor: '#2563eb',
    margin: 16,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  requestFromContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  requestFromLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
  },
  initiatorName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  initiatorPhone: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  amountContainer: {
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
  },
  amount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },
  ofTotal: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 4,
  },
  expiryBadge: {
    marginTop: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  expiredBadge: {
    backgroundColor: '#fef2f2',
  },
  expiryText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  expiredText: {
    color: '#ef4444',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  rideDetails: {
    marginLeft: 4,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#22c55e',
    marginRight: 12,
    marginTop: 4,
  },
  dropDot: {
    backgroundColor: '#ef4444',
  },
  addressLine: {
    width: 2,
    height: 24,
    backgroundColor: '#e5e7eb',
    marginLeft: 5,
    marginVertical: 4,
  },
  addressContent: {
    flex: 1,
  },
  addressLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  addressText: {
    fontSize: 14,
    color: '#111827',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  infoValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  statusBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  acceptedBadge: {
    backgroundColor: '#dcfce7',
  },
  rejectedBadge: {
    backgroundColor: '#fee2e2',
  },
  paidBadge: {
    backgroundColor: '#dbeafe',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400e',
  },
  acceptedText: {
    color: '#166534',
  },
  rejectedText: {
    color: '#dc2626',
  },
  paidText: {
    color: '#1d4ed8',
  },
  actionContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rejectButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#ef4444',
  },
  rejectButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
  },
  acceptButton: {
    backgroundColor: '#22c55e',
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  payButton: {
    backgroundColor: '#2563eb',
    marginHorizontal: 16,
    marginBottom: 16,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  payButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  paidContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#dcfce7',
    borderRadius: 12,
  },
  paidIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  paidMessage: {
    fontSize: 16,
    fontWeight: '600',
    color: '#166534',
  },
  bottomPadding: {
    height: 32,
  },
});
