import {
  CLEAR_DATE_FILTERS,
  CLEAR_FILTER_TYPE,
  CLEAR_SEARCH_VALUE,
  CLEAR_FOLLOW,
} from '../../actionTypes/followup.actions.types';

export const clearFollowUp = () => ({
  type: CLEAR_FOLLOW,
});

export const clearDateFilters = () => ({
  type: CLEAR_DATE_FILTERS,
});

export const clearSearchValue = () => ({
  type: CLEAR_SEARCH_VALUE,
});

export const clearFilterFollow = () => ({
  type: CLEAR_FILTER_TYPE,
});
