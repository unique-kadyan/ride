import { useState, useCallback } from 'react';

interface PromoCode {
  id: number;
  code: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
}

export default function usePromoCode() {
  const [appliedPromoId, setAppliedPromoId] = useState<number | null>(null);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);

  const applyPromo = useCallback(async (promoCodeId: number, originalFare: number) => {
    setIsLoading(true);
    try {
      // API call would go here
      setAppliedPromoId(promoCodeId);
      setDiscountAmount(originalFare * 0.1); // Mock 10% discount
      return { success: true };
    } catch (error) {
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const removePromo = useCallback(() => {
    setAppliedPromoId(null);
    setDiscountAmount(0);
  }, []);

  return {
    promoCodes,
    appliedPromoId,
    discountAmount,
    isLoading,
    applyPromo,
    removePromo,
  };
}
