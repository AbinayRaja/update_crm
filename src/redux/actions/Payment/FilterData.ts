import {
  ADD_PAYMENTS_SEARCH_TEXT,
  ADD_PAYMENTS_FROM_DATE,
  ADD_PAYMENTS_TO_DATE,
} from '../../actionTypes/payment.actions.types';

export const addPaymentSearchText = (data: string) => ({
  payload: data,
  type: ADD_PAYMENTS_SEARCH_TEXT,
});

export const addPaymentFromDate = (data: string) => ({
  payload: data,
  type: ADD_PAYMENTS_FROM_DATE,
});

export const addPaymentToDate = (data: string) => ({
  payload: data,
  type: ADD_PAYMENTS_TO_DATE,
});
