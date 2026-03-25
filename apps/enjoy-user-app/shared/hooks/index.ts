export { default as usePromoCode } from './usePromoCode';

// Placeholder hooks
export const useLocationValidation = () => ({
  isValidating: false,
  validationError: null,
  validateLocation: async () => true,
});
