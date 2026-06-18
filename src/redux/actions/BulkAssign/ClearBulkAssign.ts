import {
  CLEAR_DATE_FILTERS,
  CLEAR_FILTER_TYPE,
  CLEAR_SEARCH_VALUE,
  CLEAR_BULK_ASSIGN,
} from '../../actionTypes/bulkAssign.action.type';

export const clearBulkAssign = () => ({
  type: CLEAR_BULK_ASSIGN,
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
