import {UPDATE_PAYMENTS_CURRENT_PAGE} from '../../actionTypes/payment.actions.types';

export const updatePaymentCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_PAYMENTS_CURRENT_PAGE,
});
