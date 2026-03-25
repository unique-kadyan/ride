import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';

interface PromoCodeCardProps {
  code: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  maxDiscountAmount?: number;
  isLocked: boolean;
  sequenceNumber?: number;
  status: string;
  onApply?: () => void;
  isApplied?: boolean;
}

export const PromoCodeCard: React.FC<PromoCodeCardProps> = ({
  code,
  description,
  discountType,
  discountValue,
  maxDiscountAmount,
  isLocked,
  sequenceNumber,
  status,
  onApply,
  isApplied = false,
}) => {
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isLocked) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(shakeAnim, {
            toValue: 3,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: -3,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 0,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.delay(3000),
        ])
      ).start();
    }
  }, [isLocked, shakeAnim]);

  const handlePress = () => {
    if (isLocked) {
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    onApply?.();
  };

  const getDiscountText = () => {
    if (discountType === 'PERCENTAGE') {
      const maxText = maxDiscountAmount ? ` up to ₹${maxDiscountAmount}` : '';
      return `${discountValue}% OFF${maxText}`;
    }
    return `₹${discountValue} OFF`;
  };

  const getStatusColor = () => {
    if (isApplied) return '#22c55e';
    if (status === 'REDEEMED') return '#9ca3af';
    if (isLocked) return '#f59e0b';
    return '#2563eb';
  };

  const getStatusText = () => {
    if (isApplied) return 'Applied';
    if (status === 'REDEEMED') return 'Used';
    if (isLocked) return `Unlock after ride ${(sequenceNumber ?? 1) - 1}`;
    return 'Available';
  };

  return (
    <Animated.View
      style={[
        styles.container,
        isLocked && styles.containerLocked,
        isApplied && styles.containerApplied,
        status === 'REDEEMED' && styles.containerUsed,
        {
          transform: [
            { translateX: shakeAnim },
            { scale: scaleAnim },
          ],
        },
      ]}
    >
      <TouchableOpacity
        onPress={handlePress}
        disabled={status === 'REDEEMED'}
        activeOpacity={0.8}
        style={styles.touchable}
      >
        {/* Sequence Badge */}
        {sequenceNumber && (
          <View
            style={[
              styles.sequenceBadge,
              { backgroundColor: getStatusColor() + '20' },
            ]}
          >
            <Text style={[styles.sequenceText, { color: getStatusColor() }]}>
              {isLocked ? '🔒' : status === 'REDEEMED' ? '✓' : sequenceNumber}
            </Text>
          </View>
        )}

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.codeRow}>
            <Text style={[styles.code, isLocked && styles.textLocked]}>
              {isLocked ? '••••••••' : code}
            </Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor() + '15' },
              ]}
            >
              <Text style={[styles.statusText, { color: getStatusColor() }]}>
                {getStatusText()}
              </Text>
            </View>
          </View>

          <Text style={[styles.discount, isLocked && styles.textLocked]}>
            {getDiscountText()}
          </Text>

          <Text style={[styles.description, isLocked && styles.textLocked]}>
            {description}
          </Text>
        </View>

        {/* Dashed Line */}
        <View style={styles.dashedLine}>
          {Array.from({ length: 15 }).map((_, i) => (
            <View key={i} style={styles.dash} />
          ))}
        </View>

        {/* Circle Cutouts */}
        <View style={[styles.cutout, styles.cutoutLeft]} />
        <View style={[styles.cutout, styles.cutoutRight]} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  containerLocked: {
    backgroundColor: '#fefce8',
    borderWidth: 1,
    borderColor: '#fde047',
    borderStyle: 'dashed',
  },
  containerApplied: {
    backgroundColor: '#f0fdf4',
    borderWidth: 2,
    borderColor: '#22c55e',
  },
  containerUsed: {
    backgroundColor: '#f9fafb',
    opacity: 0.7,
  },
  touchable: {
    padding: 16,
    position: 'relative',
  },
  sequenceBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sequenceText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  content: {
    paddingRight: 40,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  code: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    letterSpacing: 2,
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  discount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563eb',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
  },
  textLocked: {
    color: '#9ca3af',
  },
  dashedLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 12,
  },
  dash: {
    width: 8,
    height: 2,
    backgroundColor: '#e5e7eb',
    borderRadius: 1,
  },
  cutout: {
    position: 'absolute',
    width: 24,
    height: 24,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    top: '50%',
    marginTop: -12,
  },
  cutoutLeft: {
    left: -12,
  },
  cutoutRight: {
    right: -12,
  },
});

export default PromoCodeCard;
