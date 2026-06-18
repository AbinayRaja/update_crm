import {UPDATE_DEAL_CURRENT_PAGE} from '../../actionTypes/deal.action.types';

export const updateDealCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_DEAL_CURRENT_PAGE,
});
