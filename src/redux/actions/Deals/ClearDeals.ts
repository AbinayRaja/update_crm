import {
  CLEAR_DEAL,
  CLEAR_DEAL_DATE_FILTERS,
  CLEAR_DEAL_FILTER_TYPE,
  CLEAR_DEAL_SEARCH_VALUE,
} from '../../../redux/actionTypes/deal.action.types';

export const clearDeal = () => ({
  type: CLEAR_DEAL,
});

export const clearDealFilters = () => ({
  type: CLEAR_DEAL_DATE_FILTERS,
});

export const clearDealSearchValue = () => ({
  type: CLEAR_DEAL_SEARCH_VALUE,
});

export const clearDealFilterType = () => ({
  type: CLEAR_DEAL_FILTER_TYPE,
});
