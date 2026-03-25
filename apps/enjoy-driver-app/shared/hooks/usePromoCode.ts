import { useState, useCallback, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../services/apiClient';

interface PromoCode {
  id: number;
  code: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  maxDiscountAmount?: number;
  minOrderAmount?: number;
}

interface PromoAllocation {
  id: number;
  promoCode: PromoCode;
  sequenceNumber: number;
  status: 'LOCKED' | 'UNLOCKED' | 'REDEEMED' | 'EXPIRED';
  allocatedAt: string;
  unlockedAt?: string;
  redeemedAt?: string;
}

interface UserPromosResponse {
  allocations: PromoAllocation[];
  completedRides: number;
  totalPromos: number;
  autoApplyEnabled: boolean;
  nextUnlockablePromo?: PromoAllocation;
}

interface ApplyPromoResponse {
  success: boolean;
  discountAmount: number;
  finalFare: number;
  promoCode: PromoCode;
  message?: string;
}

export function usePromoCode() {
  const queryClient = useQueryClient();
  const [appliedPromoId, setAppliedPromoId] = useState<number | null>(null);
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  // Fetch user's promo allocations
  const {
    data: promoData,
    isLoading,
    isRefetching,
    refetch,
    error,
  } = useQuery<UserPromosResponse>({
    queryKey: ['userPromos'],
    queryFn: async () => {
      const response = await apiClient.request<UserPromosResponse>({
        method: 'GET',
        url: '/promo/user',
      });
      return response.data;
    },
    staleTime: 30000,
  });

  // Apply promo code mutation
  const applyPromoMutation = useMutation({
    mutationFn: async ({
      promoCodeId,
      originalFare,
    }: {
      promoCodeId: number;
      originalFare: number;
    }) => {
      const response = await apiClient.request<ApplyPromoResponse>({
        method: 'POST',
        url: '/promo/apply',
        data: { promoCodeId, originalFare },
      });
      return response.data;
    },
    onSuccess: (data) => {
      if (data.success) {
        setAppliedPromoId(data.promoCode.id);
        setDiscountAmount(data.discountAmount);
      }
    },
  });

  // Confirm promo usage (after ride completion)
  const confirmPromoMutation = useMutation({
    mutationFn: async ({ promoCodeId, rideId }: { promoCodeId: number; rideId: string }) => {
      const response = await apiClient.request<{ success: boolean }>({
        method: 'POST',
        url: '/promo/confirm',
        data: { promoCodeId, rideId },
      });
      return response;
    },
    onSuccess: () => {
      // Invalidate promo data to refresh allocations
      queryClient.invalidateQueries({ queryKey: ['userPromos'] });
      setAppliedPromoId(null);
      setDiscountAmount(0);
    },
  });

  // Get the best available promo for auto-apply
  const getBestAvailablePromo = useCallback((): PromoAllocation | null => {
    if (!promoData?.allocations) return null;

    const unlockedPromos = promoData.allocations
      .filter((a) => a.status === 'UNLOCKED')
      .sort((a, b) => a.sequenceNumber - b.sequenceNumber);

    return unlockedPromos[0] || null;
  }, [promoData?.allocations]);

  // Auto-apply promo for new users (first 10 rides)
  const autoApplyPromo = useCallback(
    async (originalFare: number) => {
      if (!promoData?.autoApplyEnabled) return null;

      const bestPromo = getBestAvailablePromo();
      if (!bestPromo) return null;

      try {
        const result = await applyPromoMutation.mutateAsync({
          promoCodeId: bestPromo.promoCode.id,
          originalFare,
        });
        return result;
      } catch {
        return null;
      }
    },
    [promoData?.autoApplyEnabled, getBestAvailablePromo, applyPromoMutation]
  );

  // Clear applied promo
  const clearAppliedPromo = useCallback(() => {
    setAppliedPromoId(null);
    setDiscountAmount(0);
  }, []);

  // Calculate discount for a given fare
  const calculateDiscount = useCallback(
    (originalFare: number, promo: PromoCode): number => {
      if (promo.minOrderAmount && originalFare < promo.minOrderAmount) {
        return 0;
      }

      let discount = 0;
      if (promo.discountType === 'PERCENTAGE') {
        discount = (originalFare * promo.discountValue) / 100;
        if (promo.maxDiscountAmount) {
          discount = Math.min(discount, promo.maxDiscountAmount);
        }
      } else {
        discount = promo.discountValue;
      }

      return Math.min(discount, originalFare);
    },
    []
  );

  return {
    // Data
    allocations: promoData?.allocations || [],
    completedRides: promoData?.completedRides || 0,
    autoApplyEnabled: promoData?.autoApplyEnabled || false,
    appliedPromoId,
    discountAmount,

    // Loading states
    isLoading,
    isRefreshing: isRefetching,
    isApplying: applyPromoMutation.isPending,
    isConfirming: confirmPromoMutation.isPending,

    // Error states
    error,
    applyError: applyPromoMutation.error,

    // Actions
    refetch,
    applyPromo: applyPromoMutation.mutateAsync,
    confirmPromo: confirmPromoMutation.mutateAsync,
    autoApplyPromo,
    clearAppliedPromo,
    getBestAvailablePromo,
    calculateDiscount,
  };
}

export default usePromoCode;
