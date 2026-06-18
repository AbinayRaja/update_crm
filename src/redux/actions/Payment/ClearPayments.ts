import {
  CLEAR_PAYMENTS,
  CLEAR_DATE_FILTERS,
  CLEAR_SEARCH_VALUE,
} from '../../actionTypes/payment.actions.types';

export const clearPayments = () => ({
  type: CLEAR_PAYMENTS,
});

export const clearPaymentDateFilters = () => ({
  type: CLEAR_DATE_FILTERS,
});

export const clearPaymentSearchValue = () => ({
  type: CLEAR_SEARCH_VALUE,
});
