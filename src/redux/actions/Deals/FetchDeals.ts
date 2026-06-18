import {
  FETCH_DEAL_COMPLETED,
  FETCH_DEAL_FAILIURE,
  FETCH_DEAL_STARTED,
} from '../../../redux/actionTypes/deal.action.types';

//Code for Deals
export const fetchDealStart = () => ({
  type: FETCH_DEAL_STARTED,
});

export const fetchDealSuccess = (data: any) => ({
  payload: data,
  type: FETCH_DEAL_COMPLETED,
});

export const fetchDealFailure = () => ({
  type: FETCH_DEAL_FAILIURE,
});
