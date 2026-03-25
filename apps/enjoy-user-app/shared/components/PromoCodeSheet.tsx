import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { PromoCodeCard } from './PromoCodeCard';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PromoCode {
  id: number;
  code: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  maxDiscountAmount?: number;
}

interface PromoAllocation {
  id: number;
  promoCode: PromoCode;
  sequenceNumber: number;
  status: 'LOCKED' | 'UNLOCKED' | 'REDEEMED' | 'EXPIRED';
}

interface PromoCodeSheetProps {
  visible: boolean;
  onClose: () => void;
  allocations: PromoAllocation[];
  isLoading?: boolean;
  onSelectPromo: (promoId: number) => void;
  selectedPromoId?: number | null;
  originalFare: number;
}

export const PromoCodeSheet: React.FC<PromoCodeSheetProps> = ({
  visible,
  onClose,
  allocations,
  isLoading = false,
  onSelectPromo,
  selectedPromoId,
  originalFare,
}) => {
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, slideAnim, backdropAnim]);

  const availablePromos = allocations.filter((a) => a.status === 'UNLOCKED');
  const lockedPromos = allocations.filter((a) => a.status === 'LOCKED');

  const calculateSavings = (promo: PromoCode): number => {
    if (promo.discountType === 'PERCENTAGE') {
      const discount = (originalFare * promo.discountValue) / 100;
      return promo.maxDiscountAmount
        ? Math.min(discount, promo.maxDiscountAmount)
        : discount;
    }
    return Math.min(promo.discountValue, originalFare);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Backdrop */}
        <Animated.View
          style={[
            styles.backdrop,
            {
              opacity: backdropAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.5],
              }),
            },
          ]}
        >
          <TouchableOpacity
            style={styles.backdropTouchable}
            onPress={onClose}
            activeOpacity={1}
          />
        </Animated.View>

        {/* Sheet */}
        <Animated.View
          style={[
            styles.sheet,
            {
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Handle */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Apply Promo Code</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2563eb" />
            </View>
          ) : (
            <ScrollView
              style={styles.content}
              contentContainerStyle={styles.contentContainer}
              showsVerticalScrollIndicator={false}
            >
              {/* Available Promos */}
              {availablePromos.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Available Promos</Text>
                  {availablePromos.map((allocation) => (
                    <TouchableOpacity
                      key={allocation.id}
                      onPress={() => onSelectPromo(allocation.promoCode.id)}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.promoItem,
                          selectedPromoId === allocation.promoCode.id &&
                            styles.promoItemSelected,
                        ]}
                      >
                        <View style={styles.promoInfo}>
                          <Text style={styles.promoCode}>
                            {allocation.promoCode.code}
                          </Text>
                          <Text style={styles.promoDescription}>
                            {allocation.promoCode.description}
                          </Text>
                          <Text style={styles.promoSavings}>
                            You save ₹{calculateSavings(allocation.promoCode).toFixed(0)}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.radioOuter,
                            selectedPromoId === allocation.promoCode.id &&
                              styles.radioOuterSelected,
                          ]}
                        >
                          {selectedPromoId === allocation.promoCode.id && (
                            <View style={styles.radioInner} />
                          )}
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* No Available Promos */}
              {availablePromos.length === 0 && (
                <View style={styles.emptySection}>
                  <Text style={styles.emptyIcon}>🎟️</Text>
                  <Text style={styles.emptyText}>
                    No promo codes available right now
                  </Text>
                  <Text style={styles.emptySubtext}>
                    Complete more rides to unlock exclusive discounts!
                  </Text>
                </View>
              )}

              {/* Locked Promos Preview */}
              {lockedPromos.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Upcoming Rewards</Text>
                  <View style={styles.lockedPreview}>
                    {lockedPromos.slice(0, 3).map((allocation) => (
                      <View key={allocation.id} style={styles.lockedItem}>
                        <Text style={styles.lockedIcon}>🔒</Text>
                        <Text style={styles.lockedText}>
                          Ride {allocation.sequenceNumber}
                        </Text>
                      </View>
                    ))}
                    {lockedPromos.length > 3 && (
                      <View style={styles.lockedItem}>
                        <Text style={styles.moreText}>
                          +{lockedPromos.length - 3} more
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              )}
            </ScrollView>
          )}

          {/* Footer */}
          {selectedPromoId && (
            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.applyButton}
                onPress={onClose}
                activeOpacity={0.8}
              >
                <Text style={styles.applyButtonText}>Apply Promo</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  backdropTouchable: {
    flex: 1,
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.75,
    minHeight: 300,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#d1d5db',
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#6b7280',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  promoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  promoItemSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  promoInfo: {
    flex: 1,
  },
  promoCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    letterSpacing: 1,
  },
  promoDescription: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  promoSavings: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22c55e',
    marginTop: 8,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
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
  emptySection: {
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  lockedPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  lockedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fefce8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  lockedIcon: {
    fontSize: 12,
    marginRight: 6,
  },
  lockedText: {
    fontSize: 12,
    color: '#92400e',
    fontWeight: '500',
  },
  moreText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  applyButton: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});

export default PromoCodeSheet;
