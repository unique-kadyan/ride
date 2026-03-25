import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import apiClient from '../../../shared/services/apiClient';
import AppLogo from '../../components/AppLogo';

interface SubscriptionInfo {
  planName: string;
  daysRemaining: number;
  isActive: boolean;
}

interface LoyaltyStatus {
  points: number;
  tier: string;
  tierDisplayName: string;
}

const TIER_COLORS: Record<string, { bg: string; text: string }> = {
  BRONZE: { bg: '#CD7F32', text: '#fff' },
  SILVER: { bg: '#C0C0C0', text: '#333' },
  GOLD: { bg: '#FFD700', text: '#333' },
  PLATINUM: { bg: '#E5E4E2', text: '#333' },
};

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuthStore();
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);
  const [loyaltyStatus, setLoyaltyStatus] = useState<LoyaltyStatus | null>(null);

  useEffect(() => {
    // In production, fetch from API
    // Mock subscription data for development
    setSubscription({
      planName: 'Plus',
      daysRemaining: 25,
      isActive: true,
    });
    loadLoyaltyStatus();
  }, []);

  const loadLoyaltyStatus = async () => {
    try {
      const userId = user?.id || 1;
      const response = await apiClient.get<LoyaltyStatus>(`/loyalty/${userId}`);
      setLoyaltyStatus(response.data);
    } catch (error) {
      // Set mock data for development
      setLoyaltyStatus({
        points: 750,
        tier: 'GOLD',
        tierDisplayName: 'Gold',
      });
    }
  };

  const tierColor = loyaltyStatus ? TIER_COLORS[loyaltyStatus.tier] || TIER_COLORS.BRONZE : TIER_COLORS.BRONZE;

  const navigateToHomeStack = (screen: string, params?: any) => {
    navigation.navigate('HomeTab', { screen, params } as any);
  };

  const comingSoon = () => Alert.alert('Coming Soon', 'This feature is under development.');

  const menuItems = [
    { icon: '👤', title: 'Edit Profile', onPress: comingSoon },
    { icon: '⭐', title: 'Subscription', onPress: () => navigateToHomeStack('Subscription'), highlight: true },
    { icon: '🏆', title: 'Rewards', onPress: () => navigateToHomeStack('Loyalty'), highlight: true },
    { icon: '📍', title: 'Saved Places', onPress: comingSoon },
    { icon: '💳', title: 'Payment Methods', onPress: comingSoon },
    { icon: '🆘', title: 'Emergency Contacts', onPress: () => navigateToHomeStack('TrustedContacts') },
    { icon: '🎁', title: 'Refer & Earn', onPress: () => navigateToHomeStack('Referral') },
    { icon: '❓', title: 'Help & Support', onPress: comingSoon },
    { icon: '📄', title: 'Terms & Privacy', onPress: comingSoon },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileHeader}>
        <View style={{ marginBottom: 16 }}>
          <AppLogo size="small" showText={false} />
        </View>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.[0] || user?.phone?.[0] || 'U'}
            </Text>
          </View>
          {loyaltyStatus && (
            <View style={[styles.tierBadge, { backgroundColor: tierColor.bg }]}>
              <Text style={[styles.tierBadgeText, { color: tierColor.text }]}>
                {loyaltyStatus.tierDisplayName}
              </Text>
            </View>
          )}
        </View>
        {subscription?.isActive && (
          <View style={styles.subscriptionBadge}>
            <Text style={styles.subscriptionBadgeText}>{subscription.planName} Member</Text>
          </View>
        )}
        <Text style={styles.userName}>{user?.name || 'User'}</Text>
        <Text style={styles.userPhone}>+91 {user?.phone}</Text>

        {/* Loyalty Points Card */}
        <TouchableOpacity
          style={styles.loyaltyCard}
          onPress={() => navigateToHomeStack('Loyalty')}
        >
          <View style={styles.loyaltyContent}>
            <View>
              <Text style={styles.loyaltyLabel}>Reward Points</Text>
              <Text style={styles.loyaltyPoints}>
                {loyaltyStatus?.points?.toLocaleString() || '0'}
              </Text>
            </View>
            <View style={styles.loyaltyArrow}>
              <Text style={styles.loyaltyArrowText}>View Rewards &gt;</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Subscription Card */}
      {subscription?.isActive ? (
        <TouchableOpacity
          style={styles.subscriptionCard}
          onPress={() => navigateToHomeStack('SubscriptionDetails')}
        >
          <View style={styles.subscriptionCardContent}>
            <View>
              <Text style={styles.subscriptionCardTitle}>{subscription.planName} Plan</Text>
              <Text style={styles.subscriptionCardSubtitle}>
                {subscription.daysRemaining} days remaining
              </Text>
            </View>
            <Text style={styles.subscriptionCardArrow}>View Details</Text>
          </View>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.subscribeCard}
          onPress={() => navigateToHomeStack('Subscription')}
        >
          <View style={styles.subscribeCardContent}>
            <View>
              <Text style={styles.subscribeCardTitle}>Unlock Premium Benefits</Text>
              <Text style={styles.subscribeCardSubtitle}>
                Get discounts, free rides & more
              </Text>
            </View>
            <Text style={styles.subscribeCardButton}>Subscribe</Text>
          </View>
        </TouchableOpacity>
      )}

      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={item.onPress}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuTitle}>{item.title}</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Version 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  profileHeader: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingVertical: 32,
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  tierBadge: {
    position: 'absolute',
    bottom: -4,
    right: -8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#fff',
  },
  tierBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  loyaltyCard: {
    backgroundColor: '#fef3c7',
    marginTop: 16,
    marginHorizontal: 32,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fcd34d',
  },
  loyaltyContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  loyaltyLabel: {
    fontSize: 12,
    color: '#92400e',
  },
  loyaltyPoints: {
    fontSize: 24,
    fontWeight: '800',
    color: '#92400e',
  },
  loyaltyArrow: {
    alignItems: 'flex-end',
  },
  loyaltyArrowText: {
    fontSize: 12,
    color: '#b45309',
    fontWeight: '600',
  },
  subscriptionBadge: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  subscriptionBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  userName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  userPhone: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  subscriptionCard: {
    backgroundColor: '#2563eb',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  subscriptionCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subscriptionCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  subscriptionCardSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  subscriptionCardArrow: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  subscribeCard: {
    backgroundColor: '#f0f9ff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  subscribeCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subscribeCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0c4a6e',
  },
  subscribeCardSubtitle: {
    fontSize: 12,
    color: '#0369a1',
    marginTop: 2,
  },
  subscribeCardButton: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563eb',
  },
  menuContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 16,
  },
  menuTitle: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
  },
  menuArrow: {
    fontSize: 20,
    color: '#9ca3af',
  },
  logoutButton: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 24,
    marginBottom: 32,
  },
});
