import {
  FETCH_PAYMENTS_STARTED,
  FETCH_PAYMENTS_COMPLETED,
  FETCH_PAYMENTS_ERROR,
} from '../../actionTypes/payment.actions.types';

export const fetchPaymentsStart = () => ({
  type: FETCH_PAYMENTS_STARTED,
});

export const fetchPaymentsSuccess = (data: any) => ({
  payload: data,
  type: FETCH_PAYMENTS_COMPLETED,
});

export const fetchPaymentsFailure = () => ({
  type: FETCH_PAYMENTS_ERROR,
});
