import { CLEAR_DATE_FILTERS, CLEAR_FILTER_TYPE, CLEAR_SEARCH_VALUE, CLEAR_USERS } from '../../actionTypes/users.action.type';

export const clearUsers = () => ({
  type: CLEAR_USERS,
});

export const clearDateFilters = () => ({
  type: CLEAR_DATE_FILTERS,
});

export const clearSearchValue = () => ({
  type: CLEAR_SEARCH_VALUE,
});

export const clearFilterType = () => ({
  type: CLEAR_FILTER_TYPE,
});
