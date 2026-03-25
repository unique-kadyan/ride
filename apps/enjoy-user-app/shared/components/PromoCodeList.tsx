import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { PromoCodeCard } from './PromoCodeCard';

interface PromoAllocation {
  id: number;
  promoCode: {
    id: number;
    code: string;
    description: string;
    discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
    discountValue: number;
    maxDiscountAmount?: number;
  };
  sequenceNumber: number;
  status: 'LOCKED' | 'UNLOCKED' | 'REDEEMED' | 'EXPIRED';
}

interface PromoCodeListProps {
  allocations: PromoAllocation[];
  isLoading?: boolean;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  onApplyPromo?: (promoId: number) => void;
  appliedPromoId?: number | null;
  completedRides: number;
}

export const PromoCodeList: React.FC<PromoCodeListProps> = ({
  allocations,
  isLoading = false,
  isRefreshing = false,
  onRefresh,
  onApplyPromo,
  appliedPromoId,
  completedRides,
}) => {
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading your promo codes...</Text>
      </View>
    );
  }

  if (allocations.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🎟️</Text>
        <Text style={styles.emptyTitle}>No Promo Codes</Text>
        <Text style={styles.emptyDescription}>
          Complete your first ride to unlock exclusive discounts!
        </Text>
      </View>
    );
  }

  const sortedAllocations = [...allocations].sort(
    (a, b) => a.sequenceNumber - b.sequenceNumber
  );

  const unlockedCount = allocations.filter(
    (a) => a.status === 'UNLOCKED' || a.status === 'REDEEMED'
  ).length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={['#2563eb']}
            tintColor="#2563eb"
          />
        ) : undefined
      }
      showsVerticalScrollIndicator={false}
    >
      {/* Progress Header */}
      <View style={styles.progressHeader}>
        <View style={styles.progressInfo}>
          <Text style={styles.progressTitle}>Your Promo Journey</Text>
          <Text style={styles.progressSubtitle}>
            {completedRides < 10
              ? `${10 - completedRides} more rides to unlock all promos`
              : 'All promos unlocked!'}
          </Text>
        </View>
        <View style={styles.progressBadge}>
          <Text style={styles.progressCount}>{unlockedCount}/10</Text>
          <Text style={styles.progressLabel}>Unlocked</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${(unlockedCount / 10) * 100}%` },
            ]}
          />
        </View>
        <View style={styles.progressDots}>
          {Array.from({ length: 10 }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                i < unlockedCount && styles.progressDotActive,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Promo Cards */}
      <View style={styles.cardsContainer}>
        {sortedAllocations.map((allocation) => (
          <PromoCodeCard
            key={allocation.id}
            code={allocation.promoCode.code}
            description={allocation.promoCode.description}
            discountType={allocation.promoCode.discountType}
            discountValue={allocation.promoCode.discountValue}
            maxDiscountAmount={allocation.promoCode.maxDiscountAmount}
            isLocked={allocation.status === 'LOCKED'}
            sequenceNumber={allocation.sequenceNumber}
            status={allocation.status}
            onApply={() => onApplyPromo?.(allocation.promoCode.id)}
            isApplied={appliedPromoId === allocation.promoCode.id}
          />
        ))}
      </View>

      {/* Info Footer */}
      <View style={styles.infoFooter}>
        <Text style={styles.infoText}>
          💡 Promo codes are automatically applied to your rides. Complete each
          ride to unlock the next promo!
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  progressInfo: {
    flex: 1,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  progressSubtitle: {
    fontSize: 13,
    color: '#6b7280',
  },
  progressBadge: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
  },
  progressCount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  progressLabel: {
    fontSize: 10,
    color: '#bfdbfe',
    textTransform: 'uppercase',
  },
  progressBarContainer: {
    marginBottom: 24,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#2563eb',
    borderRadius: 4,
  },
  progressDots: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 2,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e5e7eb',
  },
  progressDotActive: {
    backgroundColor: '#2563eb',
  },
  cardsContainer: {
    marginBottom: 16,
  },
  infoFooter: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 16,
  },
  infoText: {
    fontSize: 13,
    color: '#1e40af',
    lineHeight: 20,
  },
});

export default PromoCodeList;
