import {PAYMENTS_LAST_SYNC} from '../../actionTypes/payment.actions.types';

export const paymentLastSync = (data: string) => ({
  payload: data,
  type: PAYMENTS_LAST_SYNC,
});
