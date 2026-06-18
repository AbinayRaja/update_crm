import {
  CLEAR_ONLINE_RESOURCE,
  CLEAR_ONLINE_DATE_FILTERS,
  CLEAR_ONLINE_SEARCH_VALUE,
  CLEAR_ONLINE_FILTER_TYPE,
} from '../../actionTypes/onlineResource.actions.types';

export const clearOnlineResources = () => ({
  type: CLEAR_ONLINE_RESOURCE,
});

export const clearOnlineDateFilters = () => ({
  type: CLEAR_ONLINE_DATE_FILTERS,
});

export const clearOnlineSearchValue = () => ({
  type: CLEAR_ONLINE_SEARCH_VALUE,
});

export const clearFilterType = () => ({
  type: CLEAR_ONLINE_FILTER_TYPE,
});
